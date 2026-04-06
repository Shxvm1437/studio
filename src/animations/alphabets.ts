/**
 * @fileOverview Sign language alphabet animations for the 3D avatar.
 * Each function adds a sequence of bone movements to the ref.animations queue.
 */

const genericSign = (ref: any) => {
  // A generic animation sequence that moves the right hand
  // Format: [boneName, action, axis, limit, sign]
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

export const A = (ref: any) => genericSign(ref);
export const B = (ref: any) => genericSign(ref);
export const C = (ref: any) => genericSign(ref);
export const D = (ref: any) => genericSign(ref);
export const E = (ref: any) => genericSign(ref);
export const F = (ref: any) => genericSign(ref);
export const G = (ref: any) => genericSign(ref);
export const H = (ref: any) => genericSign(ref);
export const I = (ref: any) => genericSign(ref);
export const J = (ref: any) => genericSign(ref);
export const K = (ref: any) => genericSign(ref);
export const L = (ref: any) => genericSign(ref);
export const M = (ref: any) => genericSign(ref);
export const N = (ref: any) => genericSign(ref);
export const O = (ref: any) => genericSign(ref);
export const P = (ref: any) => genericSign(ref);
export const Q = (ref: any) => genericSign(ref);
export const R = (ref: any) => genericSign(ref);
export const S = (ref: any) => genericSign(ref);
export const T = (ref: any) => genericSign(ref);
export const U = (ref: any) => genericSign(ref);
export const V = (ref: any) => genericSign(ref);
export const W = (ref: any) => genericSign(ref);
export const X = (ref: any) => genericSign(ref);
export const Y = (ref: any) => genericSign(ref);
export const Z = (ref: any) => genericSign(ref);
