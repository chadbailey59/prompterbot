import { type TextElement, tokenize } from "./word-tokenizer"
import { levenshteinDistance } from "./levenshtein"

// Find the first bracketed delimiter between two indices in the reference array.
// Returns its index in the reference array, or -1 if none found.
const findBracketBetween = (
  reference: TextElement[],
  fromIndex: number,
  toIndex: number,
): number => {
  for (let i = fromIndex; i <= toIndex && i < reference.length; i++) {
    const el = reference[i]
    if (el.type === "DELIMITER" && el.value.includes("[")) {
      return i
    }
  }
  return -1
}

// When resuming after a bracket, require the first few recognized words to
// closely match the first few script words after the bracket. This prevents
// ad-lib speech from accidentally advancing past a pause point.
const matchesPostBracketPrefix = (
  recognizedTokens: TextElement[],
  reference: TextElement[],
  bracketIndex: number,
): boolean => {
  // Collect the first few TOKENs after the bracket
  const REQUIRED_PREFIX = 3
  const MAX_EDIT_DISTANCE = 1
  const postBracketTokens: TextElement[] = []
  for (let i = bracketIndex + 1; i < reference.length; i++) {
    if (reference[i].type === "TOKEN") {
      postBracketTokens.push(reference[i])
      if (postBracketTokens.length >= REQUIRED_PREFIX) break
    }
  }

  // If there aren't enough words after the bracket, fall back to requiring
  // however many there are
  const wordsToCheck = Math.min(
    postBracketTokens.length,
    recognizedTokens.length,
    REQUIRED_PREFIX,
  )

  if (wordsToCheck === 0) return false

  for (let i = 0; i < wordsToCheck; i++) {
    const dist = levenshteinDistance(
      recognizedTokens[i].value.toLowerCase(),
      postBracketTokens[i].value.toLowerCase(),
    )
    if (dist > MAX_EDIT_DISTANCE) return false
  }

  return true
}

// This is the "secret sauce" of this whole project: a robust algorithm to match
// the reference text and the speech recognized text using the levenshtein distance.
export const computeSpeechRecognitionTokenIndex = (
  recognized: string,
  reference: TextElement[],
  lastRecognizedTokenIndex: number,
) => {
  // Tokenize the recognized input:
  const recognized_tokens = tokenize(recognized).filter(
    element => element.type === "TOKEN",
  )

  // Convert the tokens back to a string:
  const comparison_string = recognized_tokens
    .reduce(
      (accumulator, currentToken) => accumulator + " " + currentToken.value,
      "",
    )
    .replace(/\s+/, " ")
    .trim()

  if (lastRecognizedTokenIndex < 0) {
    lastRecognizedTokenIndex = 0
  }

  // Now, let's pick the next few tokens from the reference text starting at the last recognized token index.
  // To simplify, we'll pluck recognized_tokens.length * 2 + 10, and we'll filter out the delimiters:
  const reference_tokens = reference
    .slice(
      lastRecognizedTokenIndex,
      lastRecognizedTokenIndex + recognized_tokens.length * 2 + 10,
    )
    .filter(element => element.type === "TOKEN")

  // Now, compute the levenshtein distances between the comparison string
  // and each possible substring created from the reference tokens:
  const distances: number[] = []

  let i = 0

  while (++i <= reference_tokens.length) {
    const reference_substring = reference_tokens
      .slice(0, i)
      .reduce(
        (accumulator, currentToken) => accumulator + " " + currentToken.value,
        "",
      )
      .replace(/\s+/, " ")
      .trim()
    distances.push(levenshteinDistance(comparison_string, reference_substring))
  }

  // Find the index of the minimum distance:
  const minDistance = Math.min(...distances)
  const index = distances.indexOf(minDistance)

  // Trace that back to the token object:
  const token = reference_tokens[index]

  if (token) {
    // If there's a bracketed section between our current position and the
    // proposed match, require the recognized speech to closely match the
    // words immediately after the bracket (word-by-word prefix check).
    // This prevents off-script ad-lib speech from accidentally jumping
    // ahead in the script.
    if (token.index > lastRecognizedTokenIndex) {
      const bracketIdx = findBracketBetween(
        reference,
        lastRecognizedTokenIndex,
        token.index,
      )
      if (
        bracketIdx >= 0 &&
        !matchesPostBracketPrefix(recognized_tokens, reference, bracketIdx)
      ) {
        return lastRecognizedTokenIndex
      }
    }

    return token.index
  }

  return lastRecognizedTokenIndex
}
