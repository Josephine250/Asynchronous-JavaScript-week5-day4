// Part 1: Predict the order
// Prediction: 1, 4, 6, 3, 5, 2
// Why: 1, 4, 6 are synchronous (an async function runs normally until its first await).
// 3 and 5 are microtasks, run in the order queued. 2 is a timer (task), so it runs last.
console.log(1)
setTimeout(() => console.log(2), 0)
Promise.resolve().then(() => console.log(3))
;(async () => {
  console.log(4)
  await null
  console.log(5)
})()
console.log(6)