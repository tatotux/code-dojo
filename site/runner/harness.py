# Python test harness. Runs inside Pyodide, in each learner's browser
# (or in Node through scripts/validate.mjs). Never on a server.
#
# Takes the learner's code and the exercise.json, and reports each step by
# calling `report(json_str)`. The main thread keeps time and stops the
# worker if the code gets stuck in an infinite loop.

import builtins
import copy
import io
import json
import math
import traceback

CODE_NAME = "<your-code>"
MAX_OUTPUT = 10_000  # output characters kept per test


class _CappedOutput(io.StringIO):
    """Keeps print() output without letting it grow without limit."""

    truncated = False

    def write(self, s):
        room = MAX_OUTPUT - self.tell()
        if room <= 0:
            self.truncated = True
            return len(s)
        if len(s) > room:
            self.truncated = True
        super().write(s[:room])
        return len(s)


def _no_input(*_args, **_kwargs):
    raise RuntimeError("NO_INPUT")


def _builtins():
    b = dict(vars(builtins))
    b["input"] = _no_input
    return b


def _error_info(exc):
    line = None
    if isinstance(exc, SyntaxError) and exc.filename == CODE_NAME:
        line = exc.lineno
    else:
        for frame in traceback.extract_tb(exc.__traceback__):
            if frame.filename == CODE_NAME:
                line = frame.lineno
    message = str(exc)
    if isinstance(exc, SyntaxError):
        message = exc.msg
    return {"type": type(exc).__name__, "message": message, "line": line}


def _normalize(value):
    """Turns tuples into lists to compare with values from JSON."""
    if isinstance(value, tuple):
        return [_normalize(v) for v in value]
    if isinstance(value, list):
        return [_normalize(v) for v in value]
    if isinstance(value, dict):
        return {k: _normalize(v) for k, v in value.items()}
    return value


def _equal(actual, expected):
    if isinstance(expected, bool) or isinstance(actual, bool):
        return type(actual) is type(expected) and actual == expected
    if isinstance(expected, (int, float)) and isinstance(actual, (int, float)):
        return math.isclose(actual, expected, rel_tol=1e-9, abs_tol=1e-9)
    if isinstance(expected, list) and isinstance(actual, list):
        return len(actual) == len(expected) and all(
            _equal(a, e) for a, e in zip(actual, expected)
        )
    if isinstance(expected, dict) and isinstance(actual, dict):
        return actual.keys() == expected.keys() and all(
            _equal(actual[k], expected[k]) for k in expected
        )
    return type(actual) is type(expected) and actual == expected


def _show(value):
    text = repr(value)
    return text if len(text) <= 500 else text[:500] + "…"


def _clean_output(text):
    lines = [line.rstrip() for line in text.replace("\r\n", "\n").split("\n")]
    return "\n".join(lines).strip("\n")


def _exec_user_code(compiled, out):
    namespace = {"__name__": "__main__", "__builtins__": _builtins()}
    import contextlib

    with contextlib.redirect_stdout(out):
        exec(compiled, namespace)
    return namespace


def run(code, exercise_json, report):
    def send(**msg):
        report(json.dumps(msg, ensure_ascii=False))

    try:
        _run(code, exercise_json, send)
    except KeyboardInterrupt:
        # The main thread asked us to stop (time ran out).
        send(kind="interrupted")


def _run(code, exercise_json, send):

    exercise = json.loads(exercise_json)
    tests = exercise["tests"]
    kind = exercise.get("kind", "function")
    fn_name = (exercise.get("function") or {}).get("python")

    try:
        compiled = compile(code, CODE_NAME, "exec")
    except SyntaxError as exc:  # includes IndentationError
        send(kind="compile_error", error=_error_info(exc))
        send(kind="done", passed=0, total=len(tests))
        return

    passed = 0

    if kind == "stdout":
        for i, test in enumerate(tests):
            send(kind="test_start", index=i)
            out = _CappedOutput()
            error = None
            try:
                _exec_user_code(compiled, out)
            except KeyboardInterrupt:
                raise
            except BaseException as exc:  # noqa: BLE001 - report everything
                error = _error_info(exc)
            got = _clean_output(out.getvalue())
            want = _clean_output(test["stdout"])
            ok = error is None and got == want
            passed += ok
            send(
                kind="test_result", index=i, passed=ok,
                expected=want, actual=got, stdout=out.getvalue(),
                truncated=out.truncated, error=error,
                hint_key=None if ok or error else "output_mismatch",
            )
        send(kind="done", passed=passed, total=len(tests))
        return

    # Function exercises: run the file once first.
    module_out = _CappedOutput()
    try:
        namespace = _exec_user_code(compiled, module_out)
    except KeyboardInterrupt:
        raise
    except BaseException as exc:  # noqa: BLE001
        send(kind="runtime_error", error=_error_info(exc), stdout=module_out.getvalue())
        send(kind="done", passed=0, total=len(tests))
        return

    fn = namespace.get(fn_name)
    if not callable(fn):
        send(kind="missing_function", name=fn_name, stdout=module_out.getvalue())
        send(kind="done", passed=0, total=len(tests))
        return

    import contextlib

    for i, test in enumerate(tests):
        send(kind="test_start", index=i)
        args = copy.deepcopy(test["args"])
        call = f"{fn_name}({', '.join(_show(a) for a in test['args'])})"
        out = _CappedOutput()
        error = None
        result = None
        try:
            with contextlib.redirect_stdout(out):
                result = fn(*args)
        except KeyboardInterrupt:
            raise
        except BaseException as exc:  # noqa: BLE001
            error = _error_info(exc)
        actual = _normalize(result)
        ok = error is None and _equal(actual, test["expected"])
        passed += ok
        hint_key = None
        if not ok and error is None:
            hint_key = "forgot_return" if result is None else "wrong_value"
            if result is not None and type(actual) is not type(test["expected"]):
                if not (isinstance(actual, (int, float)) and isinstance(test["expected"], (int, float))
                        and not isinstance(actual, bool)):
                    hint_key = "wrong_type"
        send(
            kind="test_result", index=i, passed=ok, call=call,
            expected=_show(test["expected"]),
            actual=None if error else _show(result),
            stdout=out.getvalue(), truncated=out.truncated,
            error=error, hint_key=hint_key,
        )
    send(kind="done", passed=passed, total=len(tests))
