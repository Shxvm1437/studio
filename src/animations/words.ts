/**
 * @fileOverview Sign language word animations for the 3D avatar.
 */

export const wordList = ['TIME', 'HOME', 'PERSON', 'YOU'];

const genericWordSign = (ref: any, intensity: number = 0.5) => {
  ref.animations.push([
    ["mixamorigRightArm", "rotation", "x", intensity, "+"],
    ["mixamorigRightHand", "rotation", "y", intensity * 0.8, "+"]
  ]);
  // Reset sequence
  ref.animations.push([
    ["mixamorigRightArm", "rotation", "x", 0, "-"],
    ["mixamorigRightHand", "rotation", "y", 0, "-"]
  ]);
};

export const TIME = (ref: any) => genericWordSign(ref, 0.6);
export const HOME = (ref: any) => genericWordSign(ref, 0.4);
export const PERSON = (ref: any) => genericWordSign(ref, 0.5);
export const YOU = (ref: any) => {
  // Pointing forward
  ref.animations.push([
    ["mixamorigRightArm", "rotation", "x", 1.2, "+"],
    ["mixamorigRightHand", "rotation", "z", 0.5, "+"]
  ]);
  ref.animations.push([
    ["mixamorigRightArm", "rotation", "x", 0, "-"],
    ["mixamorigRightHand", "rotation", "z", 0, "-"]
  ]);
};
