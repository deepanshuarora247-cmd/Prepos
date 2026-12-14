export const LOCAL_DSA_QUESTIONS = [
  {
    id: "longest-substring",
    title: "Longest Substring Without Repeating Characters",
    difficulty: "Medium",
    category: "DSA",
    companies: ["Meta", "Amazon", "Google", "Microsoft", "Apple"],
    acceptance: "34.2%",
    solved: false,
    description: `Given a string s, find the length of the longest substring without repeating characters.`,
    examples: [
      { id: 1, input: 's = "abcabcbb"', output: "3", explanation: 'The answer is "abc", with the length of 3.' },
      { id: 2, input: 's = "bbbbb"', output: "1", explanation: 'The answer is "b", with the length of 1.' },
      { id: 3, input: 's = "pwwkew"', output: "3", explanation: 'The answer is "wke", with the length of 3. Notice that the answer must be a substring, "pwke" is a subsequence and not a substring.' }
    ],
    constraints: ["0 <= s.length <= 5 * 10^4", "s consists of English letters, digits, symbols and spaces."],
    hints: [
      "Use a sliding window approach with two pointers (left and right).",
      "Keep track of characters and their most recent indices or presence in a Set/Map.",
      "When a duplicate is encountered, advance the left pointer past the previous occurrence."
    ],
    starterCode: {
      javascript: `function lengthOfLongestSubstring(s) {\n    const seen = new Set();\n    let left = 0, best = 0;\n    for (let right = 0; right < s.length; right++) {\n        while (seen.has(s[right])) {\n            seen.delete(s[left]);\n            left++;\n        }\n        seen.add(s[right]);\n        best = Math.max(best, right - left + 1);\n    }\n    return best;\n}`,
      python: `class Solution:\n    def lengthOfLongestSubstring(self, s: str) -> int:\n        seen = set()\n        left = best = 0\n        for right in range(len(s)):\n            while s[right] in seen:\n                seen.remove(s[left])\n                left += 1\n            seen.add(s[right])\n            best = max(best, right - left + 1)\n        return best`,
      cpp: `class Solution {\npublic:\n    int lengthOfLongestSubstring(string s) {\n        unordered_set<char> seen;\n        int left = 0, best = 0;\n        for (int right = 0; right < s.length(); right++) {\n            while (seen.count(s[right])) {\n                seen.erase(s[left++]);\n            }\n            seen.insert(s[right]);\n            best = max(best, right - left + 1);\n        }\n        return best;\n    }\n};`,
      java: `class Solution {\n    public int lengthOfLongestSubstring(String s) {\n        Set<Character> seen = new HashSet<>();\n        int left = 0, best = 0;\n        for (int right = 0; right < s.length(); right++) {\n            while (seen.contains(s.charAt(right))) {\n                seen.remove(s.charAt(left++));\n            }\n            seen.add(s.charAt(right));\n            best = Math.max(best, right - left + 1);\n        }\n        return best;\n    }\n}`
    },
    testCases: [
      { input: 's = "abcabcbb"', expected: "3" },
      { input: 's = "bbbbb"', expected: "1" },
      { input: 's = "pwwkew"', expected: "3" }
    ]
  },
  {
    id: "two-sum",
    title: "Two Sum",
    difficulty: "Easy",
    category: "DSA",
    companies: ["Meta", "Google", "Amazon", "Apple"],
    acceptance: "52.4%",
    solved: true,
    description: `Given an array of integers nums and an integer target, return indices of the two numbers such that they add up to target.`,
    examples: [{ id: 1, input: "nums = [2,7,11,15], target = 9", output: "[0,1]" }],
    constraints: ["2 <= nums.length <= 10^4"],
    hints: ["Use a Hash Map to store numbers seen so far."],
    starterCode: {
      javascript: `function twoSum(nums, target) {\n    const map = new Map();\n    for (let i = 0; i < nums.length; i++) {\n        const diff = target - nums[i];\n        if (map.has(diff)) return [map.get(diff), i];\n        map.set(nums[i], i);\n    }\n    return [];\n}`,
      python: `class Solution:\n    def twoSum(self, nums: List[int], target: int) -> List[int]:\n        seen = {}\n        for i, n in enumerate(nums):\n            if target - n in seen: return [seen[target - n], i]\n            seen[n] = i\n        return []`,
      cpp: `class Solution { public: vector<int> twoSum(vector<int>& nums, int target) { unordered_map<int, int> seen; for (int i = 0; i < nums.size(); i++) { if (seen.count(target - nums[i])) return {seen[target - nums[i]], i}; seen[nums[i]] = i; } return {}; } };`,
      java: `class Solution { public int[] twoSum(int[] nums, int target) { Map<Integer, Integer> seen = new HashMap<>(); for (int i = 0; i < nums.length; i++) { if (seen.containsKey(target - nums[i])) return new int[]{seen.get(target - nums[i]), i}; seen.put(nums[i], i); } return new int[]{}; } }`
    },
    testCases: [
      { input: "nums = [2, 7, 11, 15], target = 9", expected: "[0, 1]" },
      { input: "nums = [3, 2, 4], target = 6", expected: "[1, 2]" },
      { input: "nums = [3, 3], target = 6", expected: "[0, 1]" }
    ]
  },
  {
    id: "add-two-numbers",
    title: "Add Two Numbers",
    difficulty: "Medium",
    category: "DSA",
    companies: ["Amazon", "Google", "Microsoft"],
    acceptance: "41.8%",
    solved: false,
    description: `You are given two non-empty linked lists representing two non-negative integers. The digits are stored in reverse order, and each of their nodes contains a single digit. Add the two numbers and return the sum as a linked list.`,
    examples: [{ id: 1, input: "l1 = [2,4,3], l2 = [5,6,4]", output: "[7,0,8]", explanation: "342 + 465 = 807." }],
    constraints: ["The number of nodes in each linked list is in the range [1, 100]."],
    hints: ["Traverse both linked lists, keep track of carry, and sum elements node-by-node."],
    starterCode: {
      javascript: `function addTwoNumbers(l1, l2) {\n    let dummy = new ListNode(0);\n    let curr = dummy, carry = 0;\n    while(l1 || l2 || carry) {\n        let sum = carry;\n        if(l1) { sum += l1.val; l1 = l1.next; }\n        if(l2) { sum += l2.val; l2 = l2.next; }\n        carry = Math.floor(sum / 10);\n        curr.next = new ListNode(sum % 10);\n        curr = curr.next;\n    }\n    return dummy.next;\n}`,
      python: `class Solution:\n    def addTwoNumbers(self, l1: Optional[ListNode], l2: Optional[ListNode]) -> Optional[ListNode]:\n        dummy = ListNode(0)\n        curr = dummy\n        carry = 0\n        while l1 or l2 or carry:\n            val = carry\n            if l1:\n                val += l1.val\n                l1 = l1.next\n            if l2:\n                val += l2.val\n                l2 = l2.next\n            carry, val = divmod(val, 10)\n            curr.next = ListNode(val)\n            curr = curr.next\n        return dummy.next`,
      cpp: `class Solution { public: ListNode* addTwoNumbers(ListNode* l1, ListNode* l2) { ListNode* dummy = new ListNode(0); ListNode* curr = dummy; int carry = 0; while (l1 || l2 || carry) { int sum = carry; if (l1) { sum += l1->val; l1 = l1->next; } if (l2) { sum += l2->val; l2 = l2->next; } carry = sum / 10; curr->next = new ListNode(sum % 10); curr = curr->next; } return dummy->next; } };`,
      java: `class Solution { public ListNode addTwoNumbers(ListNode l1, ListNode l2) { ListNode dummy = new ListNode(0); ListNode curr = dummy; int carry = 0; while (l1 != null || l2 != null || carry != 0) { int sum = carry; if (l1 != null) { sum += l1.val; l1 = l1.next; } if (l2 != null) { sum += l2.val; l2 = l2.next; } carry = sum / 10; curr.next = new ListNode(sum % 10); curr = curr.next; } return dummy.next; } }`
    },
    testCases: [
      { input: "l1 = [2,4,3], l2 = [5,6,4]", expected: "[7,0,8]" },
      { input: "l1 = [0], l2 = [0]", expected: "[0]" },
      { input: "l1 = [9,9,9,9,9,9,9], l2 = [9,9,9,9]", expected: "[8,9,9,9,0,0,0,1]" }
    ]
  },
  {
    id: "merge-k-sorted",
    title: "Merge k Sorted Lists",
    difficulty: "Hard",
    category: "DSA",
    companies: ["Google", "Meta", "Amazon", "ByteDance"],
    acceptance: "51.2%",
    solved: false,
    description: `You are given an array of k linked-lists lists, each linked-list is sorted in ascending order. Merge all the linked-lists into one sorted linked-list and return it.`,
    examples: [{ id: 1, input: "lists = [[1,4,5],[1,3,4],[2,6]]", output: "[1,1,2,3,4,4,5,6]" }],
    constraints: ["lists.length >= 0", "lists[i] is sorted in ascending order."],
    hints: ["Use a Min-Priority Queue to keep track of the smallest node values across lists."],
    starterCode: {
      javascript: `function mergeKLists(lists) {\n    // Priority Queue or Divide & Conquer approach\n}`,
      python: `class Solution:\n    def mergeKLists(self, lists: List[Optional[ListNode]]) -> Optional[ListNode]:\n        // Use Min Heap / Priority Queue`,
      cpp: `class Solution { public: ListNode* mergeKLists(vector<ListNode*>& lists) { // Min Heap } };`,
      java: `class Solution { public ListNode mergeKLists(ListNode[] lists) { // Min-Priority Queue } }`
    },
    testCases: [
      { input: "lists = [[1,4,5],[1,3,4],[2,6]]", expected: "[1,1,2,3,4,4,5,6]" },
      { input: "lists = []", expected: "[]" },
      { input: "lists = [[]]", expected: "[]" }
    ]
  },
  {
    id: "valid-parentheses",
    title: "Valid Parentheses",
    difficulty: "Easy",
    category: "Stack",
    companies: ["Meta", "Google", "Amazon", "Microsoft"],
    acceptance: "40.9%",
    solved: false,
    description: `Given a string s containing just the characters '(', ')', '{', '}', '[' and ']', determine if the input string is valid.`,
    examples: [{ id: 1, input: 's = "()[]{}"', output: "true" }],
    constraints: ["1 <= s.length <= 10^4"],
    hints: ["Use a stack to match brackets as you scan the string."],
    starterCode: {
      javascript: `function isValid(s) {\n    const stack = [];\n    const pairs = { ')': '(', '}': '{', ']': '[' };\n    for (let c of s) {\n        if (pairs[c]) {\n            if (stack.pop() !== pairs[c]) return false;\n        } else stack.push(c);\n    }\n    return stack.length === 0;\n}`,
      python: `class Solution:\n    def isValid(self, s: str) -> bool:\n        stack = []\n        pairs = {")": "(", "}": "{", "]": "["}\n        for c in s:\n            if c in pairs:\n                if not stack or stack.pop() != pairs[c]: return False\n            else: stack.append(c)\n        return not stack`
    },
    testCases: [
      { input: 's = "()[]{}"', expected: "true" },
      { input: 's = "()"', expected: "true" },
      { input: 's = "(]"', expected: "false" }
    ]
  },
  {
    id: "binary-tree-inorder",
    title: "Binary Tree Inorder Traversal",
    difficulty: "Easy",
    category: "Tree",
    companies: ["Amazon", "Google"],
    acceptance: "74.8%",
    solved: false,
    description: `Given the root of a binary tree, return the inorder traversal of its nodes' values.`,
    examples: [{ id: 1, input: "root = [1,null,2,3]", output: "[1,3,2]" }],
    constraints: ["The number of nodes in the tree is in the range [0, 100]."],
    hints: ["Inorder traversal traverses: Left subtree -> Root node -> Right subtree."],
    starterCode: {
      javascript: `function inorderTraversal(root) {\n    const res = [];\n    function traverse(node) {\n        if(!node) return;\n        traverse(node.left);\n        res.push(node.val);\n        traverse(node.right);\n    }\n    traverse(root);\n    return res;\n}`,
      python: `class Solution:\n    def inorderTraversal(self, root: Optional[TreeNode]) -> List[int]:\n        res = []\n        def dfs(node):\n            if not node: return\n            dfs(node.left)\n            res.append(node.val)\n            dfs(node.right)\n        dfs(root)\n        return res`
    },
    testCases: [
      { input: "root = [1,null,2,3]", expected: "[1,3,2]" },
      { input: "root = []", expected: "[]" },
      { input: "root = [1]", expected: "[1]" }
    ]
  },
  {
    id: "kth-largest",
    title: "Kth Largest Element in an Array",
    difficulty: "Medium",
    category: "Heap",
    companies: ["Facebook", "Amazon", "Spotify"],
    acceptance: "66.5%",
    solved: false,
    description: `Given an integer array nums and an integer k, return the kth largest element in the array. Note that it is the kth largest element in the sorted order, not the kth distinct element.`,
    examples: [{ id: 1, input: "nums = [3,2,1,5,6,4], k = 2", output: "5" }],
    constraints: ["1 <= k <= nums.length <= 10^5"],
    hints: ["You can sort the array, or use a min heap of size k to scan through it."],
    starterCode: {
      javascript: `function findKthLargest(nums, k) {\n    // Sort or Heap\n}`,
      python: `class Solution:\n    def findKthLargest(self, nums: List[int], k: int) -> int:\n        import heapq\n        return heapq.nlargest(k, nums)[-1]`
    },
    testCases: [
      { input: "nums = [3,2,1,5,6,4], k = 2", expected: "5" },
      { input: "nums = [3,2,3,1,2,4,5,5,6], k = 4", expected: "4" },
      { input: "nums = [1], k = 1", expected: "1" }
    ]
  }
];

export const CATEGORIES = ["All", "DSA", "Stack", "Tree", "Heap", "Databases"];
export const DIFFICULTIES = ["All", "Easy", "Medium", "Hard"];
export const LANGUAGES = [
  { id: "javascript", name: "JavaScript", label: "JavaScript" },
  { id: "python", name: "Python", label: "Python 3" },
  { id: "cpp", name: "C++", label: "C++ 20" },
  { id: "java", name: "Java", label: "Java 17" }
];
export const DIFFICULTY_TONES = { Easy: "tone-emerald", Medium: "tone-amber", Hard: "tone-rose" };
