static int count(BufferedReader reader)
        throws IOException {
    String line = reader.readLine();
    if (line == null) { return 0; }
    return 1 + count(reader);
}
