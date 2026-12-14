export default class TimingReport {
  constructor(runs) {
    this.runs = runs;
  }

  printTable(rows) {
    if (rows.length === 0) {
      return;
    }

    const columns = [...new Set(rows.flatMap((row) => Object.keys(row)))];
    const cells = rows.map((row) => columns.map((column) => {
      const value = row[column] ?? "";

      return value.replaceAll("\r", "\\r").replaceAll("\n", "\\n").replaceAll("\t", "\\t");
    }));

    const widths = columns.map((column, index) => {
      return cells.reduce((width, row) => Math.max(width, row[index].length), column.length);
    });

    const lines = [columns, ...cells].map((row) => {
      const paddedCells = row.map((cell, index) => cell.padEnd(widths[index]));

      return `│ ${paddedCells.join(" │ ")} │`;
    });
    const divider = widths.map((width) => "─".repeat(width + 2));
    const [header, ...body] = lines;

    console.log([
      `┌${divider.join("┬")}┐`,
      header,
      `├${divider.join("┼")}┤`,
      ...body,
      `└${divider.join("┴")}┘`,
    ].join("\n"));
  }

  print() {
    let exitCode = 0;

    const rows = this.runs.map((run) => {
      const { filename, elapsedMs, expected, results } = run;

      const row = { Input: filename, "Elapsed (ms)": elapsedMs.toFixed(2) };

      results.forEach((result) => {
        const { part, answer } = result;

        const column = `Part ${part}`;
        const expectedAnswer = expected[part];
        const received = answer ?? "no answer";

        let status;
        if (expectedAnswer == null) {
          status = "UNCHECKED";
        } else if (answer === String(expectedAnswer)) {
          status = "PASS";
        } else {
          status = `FAIL (expected ${expectedAnswer})`;
          exitCode = 1;
        }

        row[column] = `${status}: received ${received}`;
      });

      return row;
    });

    const totalElapsedMs = this.runs.reduce((total, run) => total + run.elapsedMs, 0);
    let average = "n/a";

    if (this.runs.length > 0) {
      const averageElapsedMs = totalElapsedMs / this.runs.length;
      average = `${averageElapsedMs.toFixed(2)} ms`;
    }

    console.log("\nTiming report:");
    this.printTable(rows);

    console.log(`Total elapsed: ${totalElapsedMs.toFixed(2)} ms`);
    console.log(`Average elapsed: ${average}`);

    return exitCode;
  }
}
