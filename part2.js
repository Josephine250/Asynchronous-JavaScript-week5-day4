// Part 2: Promises by hand
const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms))

async function countdown(n) {
  for (let i = n; i >= 1; i--) {
    console.log(i)
    await wait(1000)
  }
  console.log("Go!")
}

function coinFlip() {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      if (Math.random() < 0.5) resolve("heads")
      else reject(new Error("tails"))
    }, 300)
  })
}

await countdown(3)

// with .then / .catch
await coinFlip()
  .then((side) => console.log("then:", side))
  .catch((err) => console.log("catch:", err.message))

// with try / catch
try {
  console.log("try:", await coinFlip())
} catch (err) {
  console.log("catch block:", err.message)
}[]