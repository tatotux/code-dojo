// Compose two independently teachable operations. Each row contains the
// bilingual task and matching JS/Python expressions on x (input) or y (step 2).
import { missions } from "./missions.mjs";
import { readFile, writeFile, mkdir } from "node:fs/promises";

const numbers = [
  [
    "Dobla cada valor",
    "Double each value",
    "x.map(n => n * 2)",
    "[n * 2 for n in x]",
  ],
  [
    "Usa valores absolutos",
    "Take absolute values",
    "x.map(Math.abs)",
    "[abs(n) for n in x]",
  ],
  [
    "Eleva al cuadrado",
    "Square each value",
    "x.map(n => n ** 2)",
    "[n ** 2 for n in x]",
  ],
  [
    "Suma el índice desde cero",
    "Add each zero-based index",
    "x.map((n,i) => n+i)",
    "[n+i for i,n in enumerate(x)]",
  ],
  [
    "Invierte los signos",
    "Negate the values",
    "x.map(n => -n)",
    "[-n for n in x]",
  ],
  [
    "Usa el resto positivo módulo 5",
    "Take nonnegative remainders modulo 5",
    "x.map(n => (n%5+5)%5)",
    "[n%5 for n in x]",
  ],
  [
    "Limita cada valor al rango 0–5",
    "Clamp values to 0–5",
    "x.map(n => Math.min(5,Math.max(0,n)))",
    "[min(5,max(0,n)) for n in x]",
  ],
  [
    "Resta el primer valor a cada uno",
    "Subtract the first value from each",
    "x.map(n => n-x[0])",
    "[n-x[0] for n in x]",
  ],
  [
    "Divide entre dos y redondea hacia abajo",
    "Halve and round down",
    "x.map(n => Math.floor(n/2))",
    "[n//2 for n in x]",
  ],
];
const select = [
  [
    "Conserva los pares",
    "Keep even numbers",
    "x.filter(n => n%2 === 0)",
    "[n for n in x if n%2 == 0]",
  ],
  [
    "Conserva los impares",
    "Keep odd numbers",
    "x.filter(n => n%2 !== 0)",
    "[n for n in x if n%2 != 0]",
  ],
  [
    "Descarta ceros",
    "Drop zeros",
    "x.filter(n => n !== 0)",
    "[n for n in x if n != 0]",
  ],
  [
    "Conserva los positivos",
    "Keep positive numbers",
    "x.filter(n => n > 0)",
    "[n for n in x if n > 0]",
  ],
  [
    "Conserva los negativos",
    "Keep negative numbers",
    "x.filter(n => n < 0)",
    "[n for n in x if n < 0]",
  ],
  [
    "Usa índices pares desde cero",
    "Keep even indices starting at zero",
    "x.filter((_,i) => i%2 === 0)",
    "x[::2]",
  ],
  ["Omite los extremos", "Drop the first and last", "x.slice(1,-1)", "x[1:-1]"],
  [
    "Conserva la primera aparición de cada número",
    "Keep each number’s first occurrence",
    "[...new Set(x)]",
    "list(dict.fromkeys(x))",
  ],
  [
    "Conserva múltiplos de tres",
    "Keep multiples of three",
    "x.filter(n => n%3 === 0)",
    "[n for n in x if n%3 == 0]",
  ],
];
const summarize = [
  ["devuelve la lista", "return the list", "y", "y"],
  ["devuelve la suma", "return the sum", "y.reduce((a,b) => a+b,0)", "sum(y)"],
  ["invierte el orden", "reverse the order", "y.slice().reverse()", "y[::-1]"],
  [
    "ordena de menor a mayor",
    "sort in ascending order",
    "y.slice().sort((a,b) => a-b)",
    "sorted(y)",
  ],
  ["devuelve los dos últimos", "return the last two", "y.slice(-2)", "y[-2:]"],
  [
    "suma cada valor multiplicado por su posición desde 1",
    "sum each value times its one-based position",
    "y.reduce((a,b,i) => a+b*(i+1),0)",
    "sum(n*i for i,n in enumerate(y,1))",
  ],
  [
    "calcula sumas acumuladas",
    "compute running sums",
    "y.map((_,i) => y.slice(0,i+1).reduce((a,b) => a+b,0))",
    "[sum(y[:i+1]) for i in range(len(y))]",
  ],
  [
    "multiplica todos (vacío da 1)",
    "multiply all (empty gives 1)",
    "y.reduce((a,b) => a*b,1)",
    "__import__('math').prod(y)",
  ],
  [
    "calcula diferencias consecutivas (siguiente menos anterior)",
    "compute consecutive differences (next minus previous)",
    "y.slice(1).map((n,i) => n-y[i])",
    "[b-a for a,b in zip(y,y[1:])]",
  ],
  [
    "devuelve el rango (máximo menos mínimo, vacío da 0)",
    "return the range (max minus min, empty gives 0)",
    "y.length ? Math.max(...y)-Math.min(...y) : 0",
    "max(y)-min(y) if y else 0",
  ],
];
const words = [
  [
    "Pasa a mayúsculas",
    "Convert to uppercase",
    "x.map(w => w.toUpperCase())",
    "[w.upper() for w in x]",
  ],
  [
    "Pasa a minúsculas",
    "Convert to lowercase",
    "x.map(w => w.toLowerCase())",
    "[w.lower() for w in x]",
  ],
  [
    "Invierte cada palabra",
    "Reverse each word",
    "x.map(w => [...w].reverse().join(''))",
    "[w[::-1] for w in x]",
  ],
  [
    "Toma dos letras iniciales por palabra",
    "Take each word’s first two letters",
    "x.map(w => w.slice(0,2))",
    "[w[:2] for w in x]",
  ],
  [
    "Quita la primera letra de cada palabra",
    "Remove each first letter",
    "x.map(w => w.slice(1))",
    "[w[1:] for w in x]",
  ],
  [
    "Duplica cada palabra sin espacio",
    "Double each word without spaces",
    "x.map(w => w+w)",
    "[w*2 for w in x]",
  ],
  [
    "Conserva palabras de tres letras o más",
    "Keep words with at least three letters",
    "x.filter(w => w.length>=3)",
    "[w for w in x if len(w)>=3]",
  ],
  [
    "Conserva palabras con a minúscula",
    "Keep words containing lowercase a",
    "x.filter(w => w.includes('a'))",
    "[w for w in x if 'a' in w]",
  ],
  [
    "Añade el índice desde cero al final de cada palabra",
    "Append the zero-based index to each word",
    "x.map((w,i) => w+i)",
    "[w+str(i) for i,w in enumerate(x)]",
  ],
];
const letters = [
  ["Separa en caracteres", "Split into characters", "[...x]", "list(x)"],
  [
    "Extrae vocales sin cambiar mayúsculas",
    "Extract vowels preserving case",
    "[...x].filter(c => 'aeiouAEIOU'.includes(c))",
    "[c for c in x if c in 'aeiouAEIOU']",
  ],
  [
    "Extrae dígitos",
    "Extract digits",
    "[...x].filter(c => /[0-9]/.test(c))",
    "[c for c in x if c.isdigit()]",
  ],
  [
    "Extrae letras mayúsculas",
    "Extract uppercase letters",
    "[...x].filter(c => /[A-Z]/.test(c))",
    "[c for c in x if c.isupper()]",
  ],
  [
    "Separa en palabras por espacios sin vacíos",
    "Split at spaces and skip empty words",
    "x.split(' ').filter(Boolean)",
    "x.split()",
  ],
  [
    "Toma caracteres de índices impares desde cero",
    "Take characters at odd zero-based indices",
    "[...x].filter((_,i) => i%2)",
    "list(x[1::2])",
  ],
  [
    "Extrae letras minúsculas",
    "Extract lowercase letters",
    "[...x].filter(c => /[a-z]/.test(c))",
    "[c for c in x if c.islower()]",
  ],
  [
    "Extrae caracteres distintos en orden de aparición",
    "Extract distinct characters in first-seen order",
    "[...new Set(x)]",
    "list(dict.fromkeys(x))",
  ],
  [
    "Toma pares de caracteres consecutivos con solapamiento",
    "Take overlapping character pairs",
    "[...x.slice(1)].map((c,i) => x[i]+c)",
    "[x[i:i+2] for i in range(len(x)-1)]",
  ],
];
const format = [
  ["devuelve la lista", "return the list", "y", "y"],
  ["une con guiones", "join with hyphens", "y.join('-')", "'-'.join(y)"],
  [
    "invierte el orden de la lista",
    "reverse the list",
    "y.slice().reverse()",
    "y[::-1]",
  ],
  [
    "ordena según ASCII",
    "sort by ASCII order",
    "y.slice().sort()",
    "sorted(y)",
  ],
  [
    "devuelve las longitudes",
    "return the lengths",
    "y.map(w => w.length)",
    "[len(w) for w in y]",
  ],
  [
    "concatena sin separador",
    "concatenate without a separator",
    "y.join('')",
    "''.join(y)",
  ],
  [
    "devuelve hasta tres elementos finales",
    "return up to three trailing items",
    "y.slice(-3)",
    "y[-3:]",
  ],
  [
    "une con comas en orden inverso",
    "join in reverse order with commas",
    "y.slice().reverse().join(',')",
    "','.join(y[::-1])",
  ],
  [
    "numera desde 1 con un punto (1.A, 2.B) y devuelve la lista",
    "number from 1 with a dot (1.A, 2.B) and return the list",
    "y.map((w,i) => (i+1)+'.'+w)",
    "[str(i+1)+'.'+w for i,w in enumerate(y)]",
  ],
  [
    "rota la lista una posición a la izquierda",
    "rotate the list one place left",
    "y.slice(1).concat(y.slice(0,1))",
    "y[1:]+y[:1]",
  ],
];
const ints = [
  [3, -2, 0, 3, 6],
  [],
  [1],
  [-7, -3, -2, -9],
  [2, 2, 8, 4, 0],
  [9, 1, 5, 7, 3, 0],
  [-2, 5, 0, -2, 8, 1, 3],
];
const tracks = [
  [numbers, summarize, ints, "una lista de enteros", "a list of integers"],
  [
    words,
    format,
    [
      ["Cat", "a", "Code", "data"],
      [],
      ["x"],
      ["B", "Aa", "B", "Zoo", "A"],
      ["red", "blue", "green", "a", "at", "ax"],
    ],
    "una lista de palabras ASCII",
    "a list of ASCII words",
  ],
  [select, summarize, ints, "una lista de enteros", "a list of integers"],
  [
    letters,
    format,
    [
      "Hi 25 Aha!",
      "",
      "x",
      "AaBb9 02 XY",
      "  four  words in here ",
      "Za1B38AC09aAEiou",
    ],
    "texto ASCII con letras, dígitos, espacios o signos",
    "ASCII text with letters, digits, spaces or punctuation",
  ],
];
const langs = ["javascript", "python"];
const root = "site/year";
await mkdir(root, { recursive: true });
const index = [];
const guides = {};
for (const { id } of JSON.parse(await readFile("site/exercises/index.json"))
  .exercises) {
  guides[id] = {};
  for (const lang of langs)
    guides[id][lang] = (
      await readFile(
        "solutions/" + id + "/solution." + (lang === "python" ? "py" : "js"),
        "utf8"
      )
    )
      .trimEnd()
      .split("\n");
}
await writeFile(root + "/guides.json", JSON.stringify(guides));
for (let j = 0; j < 10; j++)
  for (let i = 0; i < 9; i++)
    for (const [a, b, inputs, es, en] of tracks) {
      const n = 29 + index.length,
        id = String(n).padStart(3, "0") + "-workshop";
      const first = a[i],
        last = b[j];
      const title = {
        es: first[0] + " · " + last[0],
        en: first[1] + " · " + last[1],
      };
      const level = Math.min(5, 2 + Math.floor((i + j) / 5));
      const entry = { id, level, title, languages: langs, workshop: true };
      index.push(entry);
      const guide = {
        javascript: [
          "function solve(x) {",
          "  const y = " + first[2] + ";",
          "  return " + last[2] + ";",
          "}",
        ],
        python: [
          "def solve(x):",
          "    y = " + first[3],
          "    return " + last[3],
        ],
      };
      const starter = {
        javascript: "function solve(x) {\n  \n}",
        python: "def solve(x):\n    pass",
      };
      const tests = inputs.map((x) => ({ args: [x] }));
      const ex = {
        ...entry,
        kind: "function",
        function: { javascript: "solve", python: "solve" },
        tests,
      };
      const solve = Function(guide.javascript.join("\n") + "\nreturn solve;")();
      for (const t of tests) t.expected = solve(...structuredClone(t.args));
      const example =
        "\n\n`solve(" +
        JSON.stringify(inputs[0]) +
        ")` → `" +
        JSON.stringify(tests[0].expected) +
        "`";
      const statement = {
        es:
          "# " +
          title.es +
          "\n\nEscribe `solve(x)`. Recibes " +
          es +
          ". " +
          first[0] +
          ". Después, " +
          last[0] +
          ". Conserva el orden salvo indicación contraria." +
          example,
        en:
          "# " +
          title.en +
          "\n\nWrite `solve(x)`. You receive " +
          en +
          ". " +
          first[1] +
          ". Then " +
          last[1] +
          ". Preserve order unless instructed otherwise." +
          example,
      };
      await writeFile(
        root + "/" + id + ".json",
        JSON.stringify({ ...ex, guide, starter, statement })
      );
    }
for (const {
  id,
  title,
  level,
  params,
  es,
  en,
  js,
  py,
  cases,
  hint,
} of missions) {
  const entry = {
    id,
    title,
    level,
    languages: langs,
    workshop: true,
    mission: true,
  };
  index.push(entry);
  const signatures = {
    javascript: "function solve(" + params + ") {",
    python: "def solve(" + params + "):",
  };
  const starter = {
    javascript: signatures.javascript + "\n  \n}",
    python: signatures.python + "\n    pass",
  };
  const guide = {
    javascript: [signatures.javascript, ...js.split("\n"), "}"],
    python: [signatures.python, ...py.split("\n")],
  };
  const tests = cases.map(([args, expected]) => ({ args, expected }));
  const signature = "`solve(" + params + ")`";
  const example =
    "\n\n`solve(" +
    tests[0].args.map((x) => JSON.stringify(x)).join(", ") +
    ")` → `" +
    JSON.stringify(tests[0].expected) +
    "`";
  const statement = {
    es: "# " + title.es + "\n\nEscribe " + signature + ". " + es + example,
    en: "# " + title.en + "\n\nWrite " + signature + ". " + en + example,
  };
  await writeFile(
    root + "/" + id + ".json",
    JSON.stringify({
      ...entry,
      kind: "function",
      function: { javascript: "solve", python: "solve" },
      guide,
      hint,
      starter,
      tests,
      statement,
    })
  );
}
await writeFile(root + "/index.json", JSON.stringify(index));
