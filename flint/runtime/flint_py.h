// Flint <-> CPython bridge. Included only by programs that import a module
// Flint does not implement natively (numpy, torch, pandas, ...). Python values
// are `Py` handles with automatic reference counting; native values convert
// at the boundary.
#pragma once
#include <Python.h>

[[noreturn]] inline void py_fail() {
  flush_out();
  PyErr_Print();
  die("PythonError", "a Python call raised an exception (traceback above)");
}

struct Py {
  PyObject* o = nullptr;
  Py() = default;
  explicit Py(PyObject* x) : o(x) { if (!o) py_fail(); }  // takes ownership of a new reference
  static Py borrow(PyObject* x) { Py p; p.o = x; Py_XINCREF(x); return p; }
  Py(const Py& p) : o(p.o) { Py_XINCREF(o); }
  Py(Py&& p) noexcept : o(p.o) { p.o = nullptr; }
  Py& operator=(Py p) { std::swap(o, p.o); return *this; }
  ~Py() { Py_XDECREF(o); }
};

// The interpreter starts on first use. An active virtualenv's site-packages is
// put on sys.path, the way `python` itself would see it.
inline void py_init() {
  if (Py_IsInitialized()) return;
  Py_InitializeEx(0);
  if (const char* venv = getenv("VIRTUAL_ENV")) {
    std::string code = "import sys, glob\nfor p in glob.glob(r'''" + std::string(venv) +
                       "/lib/python*/site-packages'''):\n    sys.path.insert(0, p)\n";
    PyRun_SimpleString(code.c_str());
  }
}
inline Py py_import(const char* name) { py_init(); return Py(PyImport_ImportModule(name)); }
inline Py py_none() { return Py::borrow(Py_None); }

// ---------- native -> Python
inline Py to_py(const Py& p) { return p; }
inline Py to_py(i64 x) { return Py(PyLong_FromLongLong(x)); }
inline Py to_py(double x) { return Py(PyFloat_FromDouble(x)); }
inline Py to_py(bool x) { return Py(PyBool_FromLong(x)); }
inline Py to_py(B8 x) { return to_py((bool)x); }
inline Py to_py(Str s) { return Py(PyUnicode_DecodeUTF8(s.p, (Py_ssize_t)s.n, "surrogateescape")); }
template <class T> Py to_py(const List<T>& l) {
  Py r(PyList_New((Py_ssize_t)l.v->size()));
  for (size_t i = 0; i < l.v->size(); i++) {
    Py x = to_py((T)(*l.v)[i]);
    PyList_SET_ITEM(r.o, (Py_ssize_t)i, x.o);
    x.o = nullptr;
  }
  return r;
}
template <class... Ts> Py to_py(const std::tuple<Ts...>& t) {
  Py r(PyTuple_New(sizeof...(Ts)));
  Py_ssize_t i = 0;
  std::apply([&](const auto&... x) { ((PyTuple_SET_ITEM(r.o, i++, [&] { Py p = to_py(x); PyObject* o = p.o; p.o = nullptr; return o; }())), ...); }, t);
  return r;
}
template <class K, class V> Py to_py(const Dict<K, V>& d) {
  Py r(PyDict_New());
  d.each([&](const K& k, auto& v) { PyDict_SetItem(r.o, to_py(k).o, to_py((V)v).o); });
  return r;
}

// ---------- Python -> native
inline i64 py_int(const Py& p) {
  Py n(PyNumber_Long(p.o));
  i64 v = PyLong_AsLongLong(n.o);
  if (v == -1 && PyErr_Occurred()) py_fail();
  return v;
}
inline double py_float(const Py& p) {
  double v = PyFloat_AsDouble(p.o);
  if (v == -1.0 && PyErr_Occurred()) py_fail();
  return v;
}
inline Str py_str(const Py& p) {
  Py s(PyObject_Str(p.o));
  Py_ssize_t n;
  const char* c = PyUnicode_AsUTF8AndSize(s.o, &n);
  if (!c) py_fail();
  return mkstr(std::string(c, (size_t)n));
}
inline bool truthy(const Py& p) { int r = PyObject_IsTrue(p.o); if (r < 0) py_fail(); return r; }
inline i64 len(const Py& p) { Py_ssize_t n = PyObject_Length(p.o); if (n < 0) py_fail(); return n; }
inline void put(std::string& o, const Py& p) { put(o, py_str(p)); }
inline void putr(std::string& o, const Py& p) { Py r(PyObject_Repr(p.o)); put(o, py_str(r)); }

// ---------- operations
inline Py py_attr(const Py& o, const char* a) { return Py(PyObject_GetAttrString(o.o, a)); }
template <class V> void py_setattr(const Py& o, const char* a, const V& v) {
  if (PyObject_SetAttrString(o.o, a, to_py(v).o) < 0) py_fail();
}
inline Py py_call(const Py& f, std::initializer_list<Py> args, std::initializer_list<std::pair<const char*, Py>> kw = {}) {
  Py t(PyTuple_New((Py_ssize_t)args.size()));
  Py_ssize_t i = 0;
  for (auto& a : args) { Py_XINCREF(a.o); PyTuple_SET_ITEM(t.o, i++, a.o); }
  Py d;
  if (kw.size()) {
    d = Py(PyDict_New());
    for (auto& [k, v] : kw) PyDict_SetItemString(d.o, k, v.o);
  }
  return Py(PyObject_Call(f.o, t.o, d.o));
}
template <class K> Py py_getitem(const Py& o, const K& k) { return Py(PyObject_GetItem(o.o, to_py(k).o)); }
template <class K, class V> void py_setitem(const Py& o, const K& k, const V& v) {
  if (PyObject_SetItem(o.o, to_py(k).o, to_py(v).o) < 0) py_fail();
}
inline Py py_slice(i64 lo, i64 hi, i64 st) {
  auto b = [](i64 x) { return x == NOARG ? py_none() : to_py(x); };
  return Py(PySlice_New(b(lo).o, b(hi).o, st == 1 ? Py_None : to_py(st).o));
}
enum PyOp { P_ADD, P_SUB, P_MUL, P_DIV, P_FDIV, P_MOD, P_POW, P_MATMUL, P_AND, P_OR, P_XOR, P_LSH, P_RSH };
template <class A, class B> Py py_bin(PyOp op, const A& a, const B& b) {
  Py x = to_py(a), y = to_py(b);
  switch (op) {
    case P_ADD: return Py(PyNumber_Add(x.o, y.o));
    case P_SUB: return Py(PyNumber_Subtract(x.o, y.o));
    case P_MUL: return Py(PyNumber_Multiply(x.o, y.o));
    case P_DIV: return Py(PyNumber_TrueDivide(x.o, y.o));
    case P_FDIV: return Py(PyNumber_FloorDivide(x.o, y.o));
    case P_MOD: return Py(PyNumber_Remainder(x.o, y.o));
    case P_POW: return Py(PyNumber_Power(x.o, y.o, Py_None));
    case P_MATMUL: return Py(PyNumber_MatrixMultiply(x.o, y.o));
    case P_AND: return Py(PyNumber_And(x.o, y.o));
    case P_OR: return Py(PyNumber_Or(x.o, y.o));
    case P_XOR: return Py(PyNumber_Xor(x.o, y.o));
    case P_LSH: return Py(PyNumber_Lshift(x.o, y.o));
    case P_RSH: return Py(PyNumber_Rshift(x.o, y.o));
  }
  return py_none();
}
template <class A, class B> Py py_cmp(int op, const A& a, const B& b) { return Py(PyObject_RichCompare(to_py(a).o, to_py(b).o, op)); }
template <class A> Py py_neg(const A& a) { return Py(PyNumber_Negative(to_py(a).o)); }
template <class C, class X> bool py_contains(const C& c, const X& x) {
  int r = PySequence_Contains(to_py(c).o, to_py(x).o);
  if (r < 0) py_fail();
  return r;
}
inline Py py_iter(const Py& o) { return Py(PyObject_GetIter(o.o)); }
inline bool py_next(const Py& it, Py& out) {
  PyObject* x = PyIter_Next(it.o);
  if (!x) { if (PyErr_Occurred()) py_fail(); return false; }
  out = Py(x);
  return true;
}
