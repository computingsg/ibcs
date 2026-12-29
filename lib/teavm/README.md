# TeaVM Java engine

Compiles and runs Java in the browser, with every file on this site. CheerpJ takes over on browsers without WebAssembly garbage collection
(before Chrome 119, Firefox 120 and Safari 18.2). `?java=cheerpj` in a page address picks CheerpJ for testing.

- `compiler.wasm`, `compiler.wasm-runtime.js`, `runtime-classlib-teavm.bin`: built from
  https://github.com/konsoletyper/teavm-javac at commit b89345ad7448692ca06fc5e77dfef96eccdbea88 (TeaVM 0.17.0, Apache License 2.0).
  The module also holds the Java compiler from OpenJDK 25 (GPL version 2 with the Classpath Exception).
- `compile-classlib-teavm.bin`: from the same build, with `FileDescriptor`, `Scanner` and `InputMismatchException` added.
  Without `FileDescriptor`, any use of `FileReader` or `FileWriter` fails to compile.
- `deobfuscator.wasm`: from `teavm-wasm-gc-deobfuscator-0.17.0.jar`. Gives real line numbers in crash reports.
- `Scanner`, `InputMismatchException`, `FileDescriptor` (`.java` and `.class`): our own small versions, because TeaVM has none.
