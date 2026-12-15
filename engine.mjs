export const example = {
  scenes: [
    {
      scene: "Entry",
      requires: "",
      teaches: "Case",
    },
    {
      scene: "Cellar",
      requires: "",
      teaches: "Key",
    },
    {
      scene: "Trial",
      requires: "Case | Key",
      teaches: "Verdict",
    },
    {
      scene: "Draft ending",
      requires: "Verdict",
      teaches: "",
    },
  ],
  choices: [
    {
      from: "Entry",
      to: "Cellar",
      label: "Search the cellar",
    },
    {
      from: "Cellar",
      to: "Trial",
      label: "Bring evidence",
    },
    {
      from: "Entry",
      to: "Trial",
      label: "Hurry to court",
    },
    {
      from: "Trial",
      to: "Entry",
      label: "Replay",
    },
  ],
  settings: [
    {
      start: "Entry",
      known: "",
    },
  ],
};

function check(ok, message) {
  if (!ok) throw new Error(message);
}

function ids(rows, key) {
  const map = new Map();
  for (const row of rows) {
    fields(row, key);
    check(!map.has(row[key]), "Duplicate " + key + " " + row[key]);
    map.set(row[key], row);
  }
  return map;
}

function lookup(map, key, label) {
  check(map.has(key), "Unknown " + label + " " + key);
  return map.get(key);
}

function setting(rows) {
  check(rows.length === 1, "Provide one settings row");
  return rows[0];
}

function group(rows, key) {
  const out = new Map();
  for (const row of rows) {
    const k = key(row);
    if (!out.has(k)) out.set(k, []);
    out.get(k).push(row);
  }
  return out;
}

function list(text) {
  if (!text.trim()) return [];
  const parts = text.split("|").map((x) => x.trim());
  check(parts.every(Boolean), "Empty item in pipe-separated list");
  return parts;
}

function fields(row, names) {
  for (const key of names.split(" ")) check(row[key].trim().length > 0, "Enter a nonblank " + key);
}

export function analyze(input) {
  const { scenes, choices } = input,
    { start, known } = setting(input.settings),
    initial = new Set(list(known));
  const nodes = ids(scenes, "scene"),
    needed = new Set(),
    requires = new Map(),
    teaches = new Map();
  lookup(nodes, start, "starting scene");
  for (const s of scenes) {
    requires.set(s.scene, new Set(list(s.requires)));
    teaches.set(s.scene, new Set(list(s.teaches)));
    for (const key of requires.get(s.scene)) needed.add(key);
  }
  const duplicateLabels = [],
    labelsByScene = new Map();
  const numbered = choices.map((edge, i) => ({ ...edge, row: i + 1 }));
  for (const edge of numbered) {
    lookup(nodes, edge.from, "departure");
    lookup(nodes, edge.to, "destination");
    fields(edge, "label");
    if (!labelsByScene.has(edge.from)) labelsByScene.set(edge.from, new Map());
    const seen = labelsByScene.get(edge.from);
    const first = seen.get(edge.label);
    if (first) duplicateLabels.push({ ...edge, firstRow: first.row, firstDestination: first.to });
    else seen.set(edge.label, edge);
  }
  check(
    needed.size * (scenes.length + choices.length) <= 1000000,
    "Reduce clue count or graph size. Limit is one million clue and graph combinations.",
  );
  const exits = group(numbered, (x) => x.from),
    gaps = [];
  let pathSteps = 0,
    witnessBudget = 8000000,
    repairSteps = 200000;
  function showPath(parts) {
    for (const part of parts) witnessBudget -= String(part).length;
    witnessBudget -= Math.max(0, parts.length - 1) * 3;
    check(witnessBudget >= 0, "Witness text too large. Split the chapter or shorten choice and scene names.");
    return parts.reverse().join(" → ");
  }
  // Search the subgraph reachable before learning one particular clue.
  function walk(clue) {
    const queue = [start],
      cameFrom = new Map([[start, null]]);
    for (let i = 0; i < queue.length; i++) {
      const scene = queue[i];
      if (clue && requires.get(scene).has(clue)) {
        const route = [scene],
          labels = [],
          choiceRows = [];
        let edge = cameFrom.get(scene);
        while (edge) {
          check(++pathSteps <= 200000, "Too many path steps. Review a smaller chapter.");
          route.push(edge.from);
          labels.push(edge.label);
          choiceRows.push(edge.row);
          edge = cameFrom.get(edge.from);
        }
        gaps.push({
          scene,
          clue,
          steps: labels.length,
          route: showPath(route),
          choices: showPath(labels),
          choiceRows: showPath(choiceRows),
        });
      }
      if (teaches.get(scene).has(clue)) continue;
      for (const edge of exits.get(scene) ?? [])
        if (!cameFrom.has(edge.to)) {
          cameFrom.set(edge.to, edge);
          queue.push(edge.to);
        }
    }
    return cameFrom;
  }

  const repairs = [];
  let total = 0;
  function repair(clue, edge, parents, steps = 0) {
    total++;
    if (repairs.length >= 50000) return;
    let routeRows = "";
    if (steps > repairSteps) routeRows = "Route preview limit reached";
    else {
      repairSteps -= steps;
      const rows = [];
      for (let via = edge; via; via = parents.get(via.from)) rows.push(via.row);
      routeRows = rows.reverse().join(" → ");
    }
    repairs.push({
      clue,
      steps,
      routeRows,
      choiceRow: edge?.row ?? "",
      from: edge?.from ?? "",
      choice: edge?.label ?? "",
      destination: edge?.to ?? start,
      action: edge ? "Introduce clue on this choice or earlier" : "Supply before opening",
    });
  }
  // The witness search can cross unmet requirements. This separate traversal
  // stops there, preserving every incoming edge, including parallel choices.
  function firstRepairs(clue) {
    if (requires.get(start).has(clue)) {
      repair(clue, null);
      return;
    }
    const queue = [start],
      parents = new Map([[start, null]]),
      depth = new Map([[start, 0]]);
    for (let i = 0; i < queue.length; i++) {
      const scene = queue[i];
      if (teaches.get(scene).has(clue)) continue;
      for (const edge of exits.get(scene) ?? []) {
        const distance = depth.get(scene) + 1;
        if (requires.get(edge.to).has(clue)) repair(clue, edge, parents, distance);
        else if (!parents.has(edge.to)) {
          parents.set(edge.to, edge);
          depth.set(edge.to, distance);
          queue.push(edge.to);
        }
      }
    }
  }
  const all = walk(null);
  for (const clue of needed)
    if (!initial.has(clue)) {
      const count = gaps.length;
      walk(clue);
      if (gaps.length > count) firstRepairs(clue);
    }
  if (total > repairs.length)
    repairs.push({
      clue: "",
      steps: "",
      routeRows: "",
      choiceRow: "",
      from: "",
      choice: "",
      destination: "",
      action: "Showing first 50000 of " + total + " repairs. Review a smaller chapter.",
    });
  const reachability = scenes.map(({ scene }) => ({
    scene,
    reachable: all.has(scene),
    via: all.get(scene)?.from ?? "",
    choices: (exits.get(scene) ?? []).length,
  }));
  return { gaps, reachability, duplicateLabels, repairs };
}
