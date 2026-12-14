// Helper classes used by Linked List and Binary Tree DSA problems
export function ListNode(val, next) {
  this.val = val === undefined ? 0 : val;
  this.next = next === undefined ? null : next;
}

export function TreeNode(val, left, right) {
  this.val = val === undefined ? 0 : val;
  this.left = left === undefined ? null : left;
  this.right = right === undefined ? null : right;
}

// Convert a JS array like [2, 4, 3] into a linked list of ListNode objects
export function arrayToLinkedList(arr) {
  if (!Array.isArray(arr) || arr.length === 0) return null;
  const dummy = new ListNode(0);
  let current = dummy;
  for (let i = 0; i < arr.length; i++) {
    current.next = new ListNode(arr[i]);
    current = current.next;
  }
  return dummy.next;
}

// Convert a linked list back into a JS array (returns undefined if function returned nothing)
export function linkedListToArray(head) {
  if (head === undefined) return undefined;
  if (head === null) return [];
  const result = [];
  let current = head;
  let steps = 0;
  while (current && steps < 10000) {
    result.push(current.val);
    current = current.next;
    steps += 1;
  }
  return result;
}

// Convert a level-order array like [1, null, 2, 3] into a binary tree of TreeNode objects
export function arrayToBinaryTree(arr) {
  if (!Array.isArray(arr) || arr.length === 0 || arr[0] === null) return null;
  const root = new TreeNode(arr[0]);
  const queue = [root];
  let index = 1;

  while (queue.length > 0 && index < arr.length) {
    const node = queue.shift();
    if (index < arr.length && arr[index] !== null) {
      node.left = new TreeNode(arr[index]);
      queue.push(node.left);
    }
    index += 1;

    if (index < arr.length && arr[index] !== null) {
      node.right = new TreeNode(arr[index]);
      queue.push(node.right);
    }
    index += 1;
  }

  return root;
}

// Parse an input string like "nums = [2, 7, 11, 15], target = 9" into { nums: [...], target: 9 }
export function parseInputAssignments(inputString) {
  const parts = [];
  let current = "";
  let bracketDepth = 0;
  let inString = false;

  for (let i = 0; i < inputString.length; i++) {
    const ch = inputString[i];
    if (ch === '"' && inputString[i - 1] !== "\\") {
      inString = !inString;
    } else if (!inString) {
      if (ch === "[" || ch === "{") bracketDepth += 1;
      if (ch === "]" || ch === "}") bracketDepth -= 1;
    }

    if (ch === "," && !inString && bracketDepth === 0) {
      parts.push(current.trim());
      current = "";
    } else {
      current += ch;
    }
  }
  if (current.trim()) parts.push(current.trim());

  const parsed = {};
  for (const part of parts) {
    const eqIndex = part.indexOf("=");
    if (eqIndex !== -1) {
      const key = part.slice(0, eqIndex).trim();
      const rawVal = part.slice(eqIndex + 1).trim();
      parsed[key] = JSON.parse(rawVal);
    }
  }
  return parsed;
}

// Deep equality check for primitive values and arrays
export function areValuesEqual(a, b) {
  if (a === b) return true;
  if (Array.isArray(a) && Array.isArray(b)) {
    if (a.length !== b.length) return false;
    for (let i = 0; i < a.length; i++) {
      if (!areValuesEqual(a[i], b[i])) return false;
    }
    return true;
  }
  return false;
}

// Format a JS value into a readable string for the console & test case results
export function formatOutputValue(value) {
  if (value === undefined) return "undefined";
  if (Array.isArray(value)) {
    return `[${value.map((item) => formatOutputValue(item)).join(", ")}]`;
  }
  return JSON.stringify(value);
}

// Maps each question ID to its expected JavaScript function name and input/output adapters
const QUESTION_RUNNERS = {
  "longest-substring": {
    fnName: "lengthOfLongestSubstring",
    buildArgs: (inputs) => [inputs.s]
  },
  "two-sum": {
    fnName: "twoSum",
    buildArgs: (inputs) => [inputs.nums, inputs.target]
  },
  "add-two-numbers": {
    fnName: "addTwoNumbers",
    buildArgs: (inputs) => [arrayToLinkedList(inputs.l1), arrayToLinkedList(inputs.l2)],
    formatReturn: linkedListToArray
  },
  "merge-k-sorted": {
    fnName: "mergeKLists",
    buildArgs: (inputs) => [inputs.lists.map((list) => arrayToLinkedList(list))],
    formatReturn: linkedListToArray
  },
  "valid-parentheses": {
    fnName: "isValid",
    buildArgs: (inputs) => [inputs.s]
  },
  "binary-tree-inorder": {
    fnName: "inorderTraversal",
    buildArgs: (inputs) => [arrayToBinaryTree(inputs.root)]
  },
  "kth-largest": {
    fnName: "findKthLargest",
    buildArgs: (inputs) => [inputs.nums, inputs.k]
  }
};

// Format console.log arguments into a single readable line
function formatLogArgs(args) {
  return args
    .map((arg) => {
      if (typeof arg === "string") return arg;
      if (arg === undefined) return "undefined";
      try {
        return JSON.stringify(arg);
      } catch {
        return String(arg);
      }
    })
    .join(" ");
}

// Run the user's code against all test cases of a question and return { status, cases, logs }
export function evaluateQuestionCode(question, code, languageId, languageLabel) {
  const logs = [`> Running ${languageLabel} on "${question.title}"...`];

  if (!code || !code.trim()) {
    const failedCases = question.testCases.map((testCase) => ({
      input: testCase.input,
      expected: testCase.expected,
      received: "(empty code)",
      passed: false
    }));
    logs.push(`0 / ${failedCases.length} test cases passed. Write a solution before running.`);
    return { status: "failed", cases: failedCases, logs };
  }

  if (languageId !== "javascript") {
    const unsupportedCases = question.testCases.map((testCase) => ({
      input: testCase.input,
      expected: testCase.expected,
      received: `Live execution supports JavaScript only (selected: ${languageLabel})`,
      passed: false
    }));
    logs.push(`Cannot execute ${languageLabel} in the browser. Switch language to JavaScript to run test cases.`);
    return { status: "failed", cases: unsupportedCases, logs };
  }

  const runner = QUESTION_RUNNERS[question.id];
  if (!runner) {
    const unknownCases = question.testCases.map((testCase) => ({
      input: testCase.input,
      expected: testCase.expected,
      received: "No test runner configured for this problem",
      passed: false
    }));
    logs.push("Error: No test runner configured for this problem.");
    return { status: "failed", cases: unknownCases, logs };
  }

  const capturedPrintLogs = [];
  const sandboxConsole = {
    log: (...args) => capturedPrintLogs.push(`[stdout] ${formatLogArgs(args)}`),
    info: (...args) => capturedPrintLogs.push(`[stdout] ${formatLogArgs(args)}`),
    warn: (...args) => capturedPrintLogs.push(`[warn] ${formatLogArgs(args)}`),
    error: (...args) => capturedPrintLogs.push(`[error] ${formatLogArgs(args)}`)
  };

  let userFunction;
  try {
    const wrappedSource = `
      "use strict";
      ${code}
      if (typeof ${runner.fnName} !== "function") {
        throw new Error("Function '${runner.fnName}' is not defined.");
      }
      return ${runner.fnName};
    `;
    const compile = new Function("console", "ListNode", "TreeNode", wrappedSource);
    userFunction = compile(sandboxConsole, ListNode, TreeNode);
  } catch (compileError) {
    const errorMessage = `${compileError.name || "Error"}: ${compileError.message}`;
    const errorCases = question.testCases.map((testCase) => ({
      input: testCase.input,
      expected: testCase.expected,
      received: errorMessage,
      passed: false
    }));
    logs.push(...capturedPrintLogs, errorMessage, `0 / ${errorCases.length} test cases passed.`);
    return { status: "failed", cases: errorCases, logs };
  }

  const evaluatedCases = question.testCases.map((testCase, index) => {
    try {
      const parsedInput = parseInputAssignments(testCase.input);
      const args = runner.buildArgs(parsedInput);
      const rawResult = userFunction(...args);
      const actualResult = runner.formatReturn ? runner.formatReturn(rawResult) : rawResult;
      const expectedValue = JSON.parse(testCase.expected);
      const passed = areValuesEqual(actualResult, expectedValue);

      return {
        input: testCase.input,
        expected: testCase.expected,
        received: passed ? testCase.expected : formatOutputValue(actualResult),
        passed
      };
    } catch (runtimeError) {
      const errText = `${runtimeError.name || "Error"}: ${runtimeError.message}`;
      logs.push(`Case ${index + 1} error: ${errText}`);
      return {
        input: testCase.input,
        expected: testCase.expected,
        received: errText,
        passed: false
      };
    }
  });

  const passedCount = evaluatedCases.filter((item) => item.passed).length;
  const allPassed = passedCount === evaluatedCases.length;

  logs.push(...capturedPrintLogs);
  logs.push(
    allPassed
      ? `Passed ${passedCount} / ${evaluatedCases.length} test cases.`
      : `Failed: ${passedCount} / ${evaluatedCases.length} test cases passed.`
  );

  return {
    status: allPassed ? "success" : "failed",
    cases: evaluatedCases,
    logs
  };
}
