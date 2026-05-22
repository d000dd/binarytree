/**
 * 二叉树节点与核心算法
 */

class TreeNode {
  constructor(val) {
    this.val = val;
    this.left = null;
    this.right = null;
  }
}

/** 解析用户输入为数组 */
function parseInput(raw) {
  const s = raw.trim();
  if (!s) throw new Error("输入不能为空");

  let arr;
  if (s.startsWith("[")) {
    arr = JSON.parse(s.replace(/'/g, '"'));
  } else {
    arr = s.split(/[,，\s]+/).map((tok) => {
      const t = tok.trim().toLowerCase();
      if (t === "null" || t === "nil" || t === "#" || t === "") return null;
      const n = Number(t);
      if (Number.isNaN(n)) throw new Error(`无法解析的值: ${tok}`);
      return n;
    });
  }

  if (!Array.isArray(arr)) throw new Error("输入格式无效");
  if (arr.length === 0 || arr.every((x) => x === null)) {
    return { root: null, values: arr };
  }

  const root = buildFromLevelOrder(arr);
  return { root, values: arr };
}

/** 层序序列构建二叉树 */
function buildFromLevelOrder(arr) {
  if (!arr.length || arr[0] === null || arr[0] === undefined) return null;

  const root = new TreeNode(arr[0]);
  const queue = [root];
  let i = 1;

  while (queue.length && i < arr.length) {
    const node = queue.shift();

    if (i < arr.length && arr[i] !== null && arr[i] !== undefined) {
      node.left = new TreeNode(arr[i]);
      queue.push(node.left);
    }
    i++;

    if (i < arr.length && arr[i] !== null && arr[i] !== undefined) {
      node.right = new TreeNode(arr[i]);
      queue.push(node.right);
    }
    i++;
  }

  return root;
}

// ——— 遍历（递归） ———

function preorderRecursive(root, out = []) {
  if (!root) return out;
  out.push(root.val);
  preorderRecursive(root.left, out);
  preorderRecursive(root.right, out);
  return out;
}

function inorderRecursive(root, out = []) {
  if (!root) return out;
  inorderRecursive(root.left, out);
  out.push(root.val);
  inorderRecursive(root.right, out);
  return out;
}

function postorderRecursive(root, out = []) {
  if (!root) return out;
  postorderRecursive(root.left, out);
  postorderRecursive(root.right, out);
  out.push(root.val);
  return out;
}

function levelorder(root) {
  if (!root) return [];
  const out = [];
  const q = [root];
  while (q.length) {
    const node = q.shift();
    out.push(node.val);
    if (node.left) q.push(node.left);
    if (node.right) q.push(node.right);
  }
  return out;
}

// ——— 遍历（非递归 / 栈） ———

function preorderIterative(root) {
  if (!root) return [];
  const out = [];
  const stack = [root];
  while (stack.length) {
    const node = stack.pop();
    out.push(node.val);
    if (node.right) stack.push(node.right);
    if (node.left) stack.push(node.left);
  }
  return out;
}

function inorderIterative(root) {
  const out = [];
  const stack = [];
  let cur = root;
  while (cur || stack.length) {
    while (cur) {
      stack.push(cur);
      cur = cur.left;
    }
    cur = stack.pop();
    out.push(cur.val);
    cur = cur.right;
  }
  return out;
}

function postorderIterative(root) {
  if (!root) return [];
  const out = [];
  const stack = [root];
  while (stack.length) {
    const node = stack.pop();
    out.push(node.val);
    if (node.left) stack.push(node.left);
    if (node.right) stack.push(node.right);
  }
  return out.reverse();
}

// ——— 结构分析 ———

function countNodes(root) {
  if (!root) return 0;
  return 1 + countNodes(root.left) + countNodes(root.right);
}

function countLeaves(root) {
  if (!root) return 0;
  if (!root.left && !root.right) return 1;
  return countLeaves(root.left) + countLeaves(root.right);
}

function height(root) {
  if (!root) return 0;
  return 1 + Math.max(height(root.left), height(root.right));
}

function nodesPerLevel(root) {
  if (!root) return [];
  const levels = [];
  let q = [root];
  while (q.length) {
    levels.push(q.length);
    const next = [];
    for (const node of q) {
      if (node.left) next.push(node.left);
      if (node.right) next.push(node.right);
    }
    q = next;
  }
  return levels;
}

function maxWidth(root) {
  const levels = nodesPerLevel(root);
  return levels.length ? Math.max(...levels) : 0;
}

// ——— 性质判断 ———

function isEmpty(root) {
  return root === null;
}

/** 满二叉树：所有非叶节点均有左右子树，且所有叶子在同一层 */
function isFullBinaryTree(root) {
  if (!root) return true;
  let leafDepth = -1;

  function dfs(node, depth) {
    if (!node) return true;
    if (!node.left && !node.right) {
      if (leafDepth === -1) leafDepth = depth;
      return leafDepth === depth;
    }
    if (!node.left || !node.right) return false;
    return dfs(node.left, depth + 1) && dfs(node.right, depth + 1);
  }

  return dfs(root, 1);
}

/** 完全二叉树：层序中一旦出现空节点，其后不能再有非空节点 */
function isCompleteBinaryTree(root) {
  if (!root) return true;
  const arr = [];
  const q = [root];

  while (q.length) {
    const node = q.shift();
    if (node) {
      arr.push(node.val);
      q.push(node.left ?? null);
      q.push(node.right ?? null);
    } else {
      arr.push(null);
    }
  }

  while (arr.length && arr[arr.length - 1] === null) arr.pop();

  let seenNull = false;
  for (const v of arr) {
    if (v === null) seenNull = true;
    else if (seenNull) return false;
  }
  return true;
}

function balanceFactor(root) {
  if (!root) return 0;
  return height(root.left) - height(root.right);
}

function isBalanced(root) {
  if (!root) return true;
  const bf = Math.abs(balanceFactor(root));
  if (bf > 1) return false;
  return isBalanced(root.left) && isBalanced(root.right);
}

function isBST(root, min = -Infinity, max = Infinity) {
  if (!root) return true;
  if (root.val <= min || root.val >= max) return false;
  return (
    isBST(root.left, min, root.val) &&
    isBST(root.right, root.val, max)
  );
}

// ——— 路径查找 ———

function findPath(root, target) {
  const path = [];
  function dfs(node) {
    if (!node) return false;
    path.push(node.val);
    if (node.val === target) return true;
    if (dfs(node.left, target) || dfs(node.right, target)) return true;
    path.pop();
    return false;
  }
  const found = dfs(root, target);
  return found ? [...path] : null;
}

function findLevel(root, target) {
  if (!root) return -1;
  let level = 1;
  let q = [root];
  while (q.length) {
    for (const node of q) {
      if (node.val === target) return level;
    }
    const next = [];
    for (const node of q) {
      if (node.left) next.push(node.left);
      if (node.right) next.push(node.right);
    }
    q = next;
    level++;
  }
  return -1;
}

function exists(root, target) {
  return findPath(root, target) !== null;
}

// ——— 文本树形输出（作业示例风格） ———

function buildAsciiTree(root) {
  if (!root) return "(空树)";

  const h = height(root);
  const levels = [];

  function collect(node, depth, index) {
    if (!node) return;
    if (!levels[depth]) levels[depth] = {};
    levels[depth][index] = node;
    collect(node.left, depth + 1, index * 2);
    collect(node.right, depth + 1, index * 2 + 1);
  }
  collect(root, 0, 0);

  const unit = 4;
  const width = Math.pow(2, h) * unit;
  const lines = [];

  function centerPos(depth, index) {
    const slots = Math.pow(2, depth);
    return Math.floor(((index * 2 + 1) * width) / (slots * 2));
  }

  for (let d = 0; d < h; d++) {
    const row = levels[d] || {};
    const chars = new Array(width).fill(" ");
    const count = Math.pow(2, d);

    for (let i = 0; i < count; i++) {
      const node = row[i];
      if (!node) continue;
      const pos = centerPos(d, i);
      const label = String(node.val);
      const start = pos - Math.floor(label.length / 2);
      for (let c = 0; c < label.length; c++) {
        if (start + c >= 0 && start + c < width) chars[start + c] = label[c];
      }
    }
    lines.push(chars.join("").replace(/\s+$/, ""));

    if (d < h - 1) {
      const links = new Array(width).fill(" ");
      for (let i = 0; i < count; i++) {
        const node = row[i];
        if (!node) continue;
        if (node.left) links[centerPos(d + 1, i * 2)] = "/";
        if (node.right) links[centerPos(d + 1, i * 2 + 1)] = "\\";
      }
      const linkLine = links.join("").replace(/\s+$/, "");
      if (linkLine.trim()) lines.push(linkLine);
    }
  }

  return lines.join("\n");
}

/** 综合分析 */
function analyzeTree(root) {
  const empty = isEmpty(root);
  return {
    empty,
    traversals: {
      preorderRecursive: preorderRecursive(root),
      preorderIterative: preorderIterative(root),
      inorderRecursive: inorderRecursive(root),
      inorderIterative: inorderIterative(root),
      postorderRecursive: postorderRecursive(root),
      postorderIterative: postorderIterative(root),
      levelorder: levelorder(root),
    },
    structure: {
      nodeCount: countNodes(root),
      leafCount: countLeaves(root),
      treeHeight: height(root),
      perLevel: nodesPerLevel(root),
      maxWidth: maxWidth(root),
    },
    properties: {
      isEmpty: empty,
      isFull: empty ? false : isFullBinaryTree(root),
      isComplete: empty ? false : isCompleteBinaryTree(root),
      isBalanced: empty ? false : isBalanced(root),
      isBST: empty ? false : isBST(root),
    },
    ascii: buildAsciiTree(root),
  };
}

function searchTarget(root, target) {
  const num = Number(target);
  if (target === "" || Number.isNaN(num)) {
    return { error: "请输入有效的目标数值" };
  }
  const path = findPath(root, num);
  if (!path) {
    return { found: false, target: num };
  }
  return {
    found: true,
    target: num,
    path,
    level: findLevel(root, num),
  };
}
