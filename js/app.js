/**
 * 二叉树可视化分析器 — UI 逻辑
 */

const EXAMPLE = "[8, 4, 12, 2, 6, 10, 14, null, null, 5, 7]";

let currentRoot = null;

const $ = (id) => document.getElementById(id);

function showError(msg) {
  const el = $("parseError");
  el.textContent = msg;
  el.hidden = !msg;
}

function formatList(arr) {
  return arr.length ? arr.join(" ") : "(空)";
}

function renderTraversals(t) {
  const rows = [
    ["前序遍历（递归）", t.preorderRecursive],
    ["前序遍历（非递归）", t.preorderIterative],
    ["中序遍历（递归）", t.inorderRecursive],
    ["中序遍历（非递归）", t.inorderIterative],
    ["后序遍历（递归）", t.postorderRecursive],
    ["后序遍历（非递归）", t.postorderIterative],
    ["层序遍历", t.levelorder],
  ];

  $("traversalTable").innerHTML = rows
    .map(
      ([label, vals]) =>
        `<tr><td>${label}</td><td class="values">${formatList(vals)}</td></tr>`
    )
    .join("");
}

function renderStructure(s) {
  $("structureStats").innerHTML = `
    <li>节点总数：<strong>${s.nodeCount}</strong></li>
    <li>叶子节点数量：<strong>${s.leafCount}</strong></li>
    <li>树的高度：<strong>${s.treeHeight}</strong></li>
    <li>每一层节点数：<strong>[${s.perLevel.join(", ")}]</strong></li>
    <li>最大宽度：<strong>${s.maxWidth}</strong></li>
  `;
}

function renderProperties(p) {
  const items = [
    ["是否为空树", p.isEmpty],
    ["是否为满二叉树", p.isFull],
    ["是否为完全二叉树", p.isComplete],
    ["是否为平衡二叉树", p.isBalanced],
    ["是否为二叉搜索树", p.isBST],
  ];

  $("propertyList").innerHTML = items
    .map(([label, yes]) => {
      const cls = yes ? "yes" : "no";
      const text = yes ? "是" : "否";
      return `<li>${label}：<span class="${cls}">${text}</span></li>`;
    })
    .join("");
}

function renderPathResult(res) {
  const el = $("pathResult");
  if (res.error) {
    el.innerHTML = `<span class="not-found">${res.error}</span>`;
    return;
  }
  if (!res.found) {
    el.innerHTML = `<span class="not-found">未找到节点 ${res.target}</span>`;
    return;
  }
  el.innerHTML = `
    <span class="found">已找到节点 ${res.target}</span>
    <div class="detail">从根到该节点的路径：<strong>${res.path.join(" → ")}</strong></div>
    <div class="detail">所在层数（根为第 1 层）：<strong>${res.level}</strong></div>
  `;
}

function drawCanvas(root) {
  const canvas = $("treeCanvas");
  const ctx = canvas.getContext("2d");
  const dpr = window.devicePixelRatio || 1;

  if (!root) {
    canvas.style.display = "none";
    return;
  }
  canvas.style.display = "block";

  const h = height(root);
  const nodeCount = countNodes(root);
  const nodeRadius = Math.max(14, Math.min(22, 280 / nodeCount));
  const levelGap = Math.max(55, 320 / h);
  const horizUnit = nodeRadius * 2 + 28;
  const padding = nodeRadius + 20;
  const treeW = Math.max(400, Math.pow(2, h) * horizUnit + padding * 2);
  const treeH = h * levelGap + padding * 2 + nodeRadius * 2;

  canvas.width = treeW * dpr;
  canvas.height = treeH * dpr;
  canvas.style.width = `${treeW}px`;
  canvas.style.height = `${treeH}px`;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.fillStyle = "#f0f2f5";
  ctx.fillRect(0, 0, treeW, treeH);

  const positions = new Map();
  const innerW = treeW - padding * 2;

  function assignPos(node, depth, index) {
    if (!node) return;
    const slots = Math.pow(2, depth);
    const x = padding + ((index * 2 + 1) * innerW) / (slots * 2);
    const y = padding + nodeRadius + depth * levelGap;
    positions.set(node, { x, y });
    assignPos(node.left, depth + 1, index * 2);
    assignPos(node.right, depth + 1, index * 2 + 1);
  }
  assignPos(root, 0, 0);

  function drawEdges(node) {
    if (!node) return;
    const p = positions.get(node);
    ctx.strokeStyle = "#94a3b8";
    ctx.lineWidth = 1.5;
    for (const child of [node.left, node.right]) {
      if (child) {
        const c = positions.get(child);
        ctx.beginPath();
        ctx.moveTo(p.x, p.y + nodeRadius);
        ctx.lineTo(c.x, c.y - nodeRadius);
        ctx.stroke();
        drawEdges(child);
      }
    }
  }

  function drawNodes(node) {
    if (!node) return;
    const { x, y } = positions.get(node);
    ctx.beginPath();
    ctx.arc(x, y, nodeRadius, 0, Math.PI * 2);
    ctx.fillStyle = "#2563eb";
    ctx.fill();
    ctx.strokeStyle = "#1d4ed8";
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = "#ffffff";
    ctx.font = `600 ${Math.floor(nodeRadius * 0.85)}px system-ui`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(String(node.val), x, y);
    drawNodes(node.left);
    drawNodes(node.right);
  }

  drawEdges(root);
  drawNodes(root);
}

function buildAndAnalyze() {
  showError("");
  try {
    const { root } = parseInput($("treeInput").value);
    currentRoot = root;

    $("vizSection").hidden = false;
    $("resultSection").hidden = false;

    const result = analyzeTree(root);
    $("treeAscii").textContent = result.ascii || "(空树)";

    renderTraversals(result.traversals);
    renderStructure(result.structure);
    renderProperties(result.properties);
    drawCanvas(root);

    $("pathResult").innerHTML =
      '<span class="detail">输入目标值后点击「查找」</span>';
  } catch (e) {
    showError(e.message || String(e));
    currentRoot = null;
  }
}

function onSearch() {
  if (!currentRoot) {
    renderPathResult({ error: "请先构建二叉树" });
    return;
  }
  renderPathResult(searchTarget(currentRoot, $("targetValue").value.trim()));
}

$("btnBuild").addEventListener("click", buildAndAnalyze);
$("btnExample").addEventListener("click", () => {
  $("treeInput").value = EXAMPLE;
  buildAndAnalyze();
});
$("btnClear").addEventListener("click", () => {
  $("treeInput").value = "";
  showError("");
  currentRoot = null;
  $("vizSection").hidden = true;
  $("resultSection").hidden = true;
});
$("btnSearch").addEventListener("click", onSearch);
$("targetValue").addEventListener("keydown", (e) => {
  if (e.key === "Enter") onSearch();
});

// 默认加载示例
document.addEventListener("DOMContentLoaded", buildAndAnalyze);
