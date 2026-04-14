/**
 * @fileOverview Sign language alphabet animations for the 3D avatar.
 */

const genericSign = (ref: any, char: string) => {
  // Format: [boneName, action, axis, limit, sign]
  // In a real scenario, each letter has unique bone rotations.
  // This simulator moves the right hand to represent the sign.
  ref.animations.push([
    ["mixamorigRightHand", "rotation", "x", 0.3, "+"],
    ["mixamorigRightHand", "rotation", "z", 0.2, "+"]
  ]);
  // Reset sequence
  ref.animations.push([
    ["mixamorigRightHand", "rotation", "x", 0, "-"],
    ["mixamorigRightHand", "rotation", "z", 0, "-"]
  ]);
};

export const A = (ref: any) => genericSign(ref, 'A');
export const B = (ref: any) => genericSign(ref, 'B');
export const C = (ref: any) => genericSign(ref, 'C');
export const D = (ref: any) => genericSign(ref, 'D');
export const E = (ref: any) => genericSign(ref, 'E');
export const F = (ref: any) => genericSign(ref, 'F');
export const G = (ref: any) => genericSign(ref, 'G');
export const H = (ref: any) => genericSign(ref, 'H');
export const I = (ref: any) => genericSign(ref, 'I');
export const J = (ref: any) => genericSign(ref, 'J');
export const K = (ref: any) => genericSign(ref, 'K');
export const L = (ref: any) => genericSign(ref, 'L');
export const M = (ref: any) => genericSign(ref, 'M');
export const N = (ref: any) => genericSign(ref, 'N');
export const O = (ref: any) => genericSign(ref, 'O');
export const P = (ref: any) => genericSign(ref, 'P');
export const Q = (ref: any) => genericSign(ref, 'Q');
export const R = (ref: any) => genericSign(ref, 'R');
export const S = (ref: any) => genericSign(ref, 'S');
export const T = (ref: any) => genericSign(ref, 'T');
export const U = (ref: any) => genericSign(ref, 'U');
export const V = (ref: any) => genericSign(ref, 'V');
export const W = (ref: any) => genericSign(ref, 'W');
export const X = (ref: any) => genericSign(ref, 'X');
export const Y = (ref: any) => genericSign(ref, 'Y');
export const Z = (ref: any) => genericSign(ref, 'Z');
