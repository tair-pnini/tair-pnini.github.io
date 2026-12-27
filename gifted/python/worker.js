// מריץ את קוד הפייתון של התלמידים בתוך הדפדפן (Pyodide). שום דבר לא נשלח לשרת.
import { loadPyodide } from 'https://cdn.jsdelivr.net/pyodide/v314.0.8/full/pyodide.mjs';

const LIMIT = 20000;
let py, out = '', sent = 0, last = 0, capped = false, answer = null;

function flush() {
  if (out) postMessage({ type: 'out', text: out });
  out = ''; last = performance.now();
}
self.labWrite = (s) => {
  if (capped) return;
  sent += s.length; out += s;
  if (sent > LIMIT) { capped = true; flush(); postMessage({ type: 'capped' }); return; }
  if (performance.now() - last > 40) flush();
};
self.labAsk = (prompt) => {
  flush();
  return new Promise((ok) => { answer = ok; postMessage({ type: 'ask', prompt }); });
};

const SETUP = `
import sys, io, ast, builtins, traceback, linecache
from js import labWrite, labAsk
from pyodide.ffi import run_sync, can_run_sync

class _Out(io.TextIOBase):
    def writable(self): return True
    def write(self, s):
        labWrite(str(s)); return len(s)
sys.stdout = sys.stderr = _Out()

async def _ask(prompt=""):
    prompt = str(prompt)
    value = await labAsk(prompt)
    labWrite(prompt + value + "\\n")
    return value

def _show(v):
    if v is not None: print(repr(v))

class _Await(ast.NodeTransformer):
    # for browsers that cannot pause Python: input(...) becomes await _ask(...)
    def visit_FunctionDef(self, n): return n
    def visit_Lambda(self, n): return n
    def visit_Call(self, n):
        self.generic_visit(n)
        if isinstance(n.func, ast.Name) and n.func.id == "input":
            n.func.id = "__lab_ask"
            return ast.copy_location(ast.Await(n), n)
        return n

def _sync_input(prompt=""):
    if can_run_sync(): return run_sync(_ask(prompt))
    raise RuntimeError("input() inside a function is not supported in this browser")

_G = {"__name__": "__main__", "__builtins__": builtins, "__lab_ask": _ask, "__lab_show": _show}

async def _run(src):
    builtins.input = _sync_input
    linecache.cache["cell"] = (len(src), None, src.splitlines(True), "cell")
    try:
        tree = ast.parse(src, "cell")
        if tree.body and isinstance(tree.body[-1], ast.Expr):
            e = tree.body[-1]
            e.value = ast.copy_location(ast.Call(ast.copy_location(ast.Name("__lab_show", ast.Load()), e.value), [e.value], []), e.value)
        flags = 0
        if not can_run_sync():
            tree = _Await().visit(tree); flags = ast.PyCF_ALLOW_TOP_LEVEL_AWAIT
        r = eval(compile(tree, "cell", "exec", flags=flags), _G)
        if r is not None: await r
        return None
    except SystemExit:
        return None
    except BaseException as e:
        tb = [f for f in traceback.extract_tb(e.__traceback__) if f.filename == "cell"]
        line = e.lineno if isinstance(e, SyntaxError) else (tb[-1].lineno if tb else None)
        text = "".join(traceback.format_list(tb)) + "".join(traceback.format_exception_only(e))
        import json
        return json.dumps({"kind": type(e).__name__, "msg": str(e), "line": line, "text": text.replace('File "cell", ', "").replace(", in <module>", "")})
`;

const ready = (async () => {
  py = await loadPyodide();
  await py.runPythonAsync(SETUP);
  postMessage({ type: 'ready' });
})().catch((e) => postMessage({ type: 'loadfail', text: String(e) }));

onmessage = async ({ data }) => {
  if (data.type === 'answer') { const f = answer; answer = null; if (f) f(data.value); return; }
  await ready;
  sent = 0; capped = false; out = '';
  py.globals.set('_src', data.src);
  let error = null;
  try { const r = await py.runPythonAsync('await _run(_src)'); error = r ? JSON.parse(r) : null; }
  catch (e) { error = { kind: 'Error', msg: String(e), line: null, text: String(e) }; }
  flush();
  postMessage({ type: 'done', error });
};
