const $ = (selector, root = document) =>
  root.querySelector(selector);

const $$ = (selector, root = document) =>
  [...root.querySelectorAll(selector)];

document.addEventListener("DOMContentLoaded", () => {

  /* TOOL SEARCH */

  const search = $("[data-tool-search]");

  if (search) {
    search.addEventListener("input", () => {
      const query = search.value.toLowerCase();

      $$("[data-searchable]").forEach(element => {
        element.hidden =
          !element.textContent.toLowerCase().includes(query);
      });
    });
  }

  /* TOOL CALCULATIONS */

  const form = $("[data-tool-form]");

  if (!form) return;

  const tool = form.dataset.tool;

  const value = name =>
    Number($(`[name="${name}"]`, form)?.value || 0);

  const output = $("[data-result]", form);

  const format = number =>
    Number.isFinite(number)
      ? number.toLocaleString(undefined, {
          maximumFractionDigits: 4
        })
      : "Enter valid values";

  form.addEventListener("submit", async event => {
    event.preventDefault();

    const a = value("a");
    const b = value("b");

    let result = "";

    switch (tool) {

      case "percentage-calculator":
        result = `${a}% of ${b} = ${format(a * b / 100)}`;
        break;

      case "discount-calculator":
        result =
          `Sale price: ${format(a * (1 - b / 100))}. ` +
          `You save: ${format(a * b / 100)}.`;
        break;

      case "word-counter": {
        const text = $("[name='text']", form).value.trim();

        const words = text
          ? text.split(/\s+/).length
          : 0;

        const sentences =
          (text.match(/[.!?]+/g) || []).length;

        result =
          `${words} words · ${text.length} characters · ` +
          `${sentences} sentences`;

        break;
      }

      case "case-converter": {
        const text = $("[name='text']", form).value;

        const mode = $("[name='mode']", form).value;

        if (mode === "upper") {
          result = text.toUpperCase();
        } else if (mode === "lower") {
          result = text.toLowerCase();
        } else if (mode === "title") {
          result = text.toLowerCase().replace(
            /\b\w/g,
            character => character.toUpperCase()
          );
        } else {
          result =
            text.charAt(0).toUpperCase() +
            text.slice(1).toLowerCase();
        }

        break;
      }

      case "space-cleaner": {
        result = $("[name='text']", form)
          .value
          .replace(/\s+/g, " ")
          .trim();

        break;
      }

      case "age-calculator": {
        const birth = new Date(
          $("[name='date']", form).value
        );

        if (isNaN(birth)) {
          result = "Choose your date of birth.";
          break;
        }

        const today = new Date();

        let years =
          today.getFullYear() - birth.getFullYear();

        let months =
          today.getMonth() - birth.getMonth();

        if (today.getDate() < birth.getDate()) {
          months--;
        }

        if (months < 0) {
          years--;
          months += 12;
        }

        result = `${years} years and ${months} months`;

        break;
      }

      case "date-difference": {
        const first = new Date(
          $("[name='date1']", form).value
        );

        const second = new Date(
          $("[name='date2']", form).value
        );

        if (isNaN(first) || isNaN(second)) {
          result = "Choose both dates.";
          break;
        }

        result =
          `${Math.abs(
            Math.round((second - first) / 86400000)
          )} days`;

        break;
      }

      case "reading-time": {
        const text = $("[name='text']", form).value.trim();

        const words = text
          ? text.split(/\s+/).length
          : 0;

        result =
          `Estimated reading time: ${Math.max(
            1,
            Math.ceil(words / 200)
          )} minute(s)`;

        break;
      }

      case "length-converter": {
        const units = {
          cm: 0.01,
          m: 1,
          km: 1000,
          in: 0.0254,
          ft: 0.3048
        };

        const from = $("[name='from']", form).value;
        const to = $("[name='to']", form).value;

        result =
          `${format(a * units[from] / units[to])} ${to}`;

        break;
      }

      case "weight-converter": {
        const units = {
          kg: 1,
          g: 0.001,
          lb: 0.45359237,
          oz: 0.0283495
        };

        const from = $("[name='from']", form).value;
        const to = $("[name='to']", form).value;

        result =
          `${format(a * units[from] / units[to])} ${to}`;

        break;
      }

      case "temperature-converter": {
        const from = $("[name='from']", form).value;
        const to = $("[name='to']", form).value;

        let celsius = a;

        if (from === "F") {
          celsius = (a - 32) * 5 / 9;
        }

        if (from === "K") {
          celsius = a - 273.15;
        }

        let converted = celsius;

        if (to === "F") {
          converted = celsius * 9 / 5 + 32;
        }

        if (to === "K") {
          converted = celsius + 273.15;
        }

        result = `${format(converted)} °${to}`;

        break;
      }

      case "salary-converter": {
        const periods = {
          hour: 2080,
          week: 52,
          month: 12,
          year: 1
        };

        const period =
          $("[name='period']", form).value;

        result =
          `Estimated yearly salary: ${
            format(a * periods[period])
          }`;

        break;
      }

      case "overtime-calculator": {
        result =
          `Estimated overtime pay: ${
            format(a * b * 1.5)
          }`;

        break;
      }

      case "pdf-merge": {
        const files = $("[data-pdf-files]", form).files;

        if (files.length < 2) {
          result = "Please select at least two PDF files.";
          break;
        }

        try {
          const { PDFDocument } = await import(
            "https://cdn.jsdelivr.net/npm/pdf-lib@1.17.1/+esm"
          );

          const merged = await PDFDocument.create();

          for (const file of files) {
            const document = await PDFDocument.load(
              await file.arrayBuffer()
            );

            const pages = await merged.copyPages(
              document,
              document.getPageIndices()
            );

            pages.forEach(page => merged.addPage(page));
          }

          const bytes = await merged.save();

          const url = URL.createObjectURL(
            new Blob([bytes], {
              type: "application/pdf"
            })
          );

          const download = document.createElement("a");

          download.href = url;
          download.download = "nordmex-merged.pdf";

          download.click();

          URL.revokeObjectURL(url);

          result = "Your merged PDF has been downloaded.";

        } catch (error) {
          result =
            "Unable to merge PDFs. Please check your files.";
        }

        break;
      }

      default:
        result = "This tool is not available yet.";
    }

    output.textContent = result;
  });

});
