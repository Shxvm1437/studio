/**
 * @fileOverview Sign language word animations for the 3D avatar.
 */

export const wordList = [
  "HELLO", "GOODBYE", "PLEASE", "THANK YOU", "WATER", "FOOD", "HELP", 
  "FRIEND", "SCHOOL", "FAMILY", "LOVE", "MOTHER", "FATHER", "YES", "NO"
];

const genericWordSign = (ref: any) => {
  ref.animations.push([
    ["mixamorigRightArm", "rotation", "x", 0.5, "+"],
    ["mixamorigRightHand", "rotation", "y", 0.4, "+"]
  ]);
  ref.animations.push([
    ["mixamorigRightArm", "rotation", "x", 0, "-"],
    ["mixamorigRightHand", "rotation", "y", 0, "-"]
  ]);
};

export const HELLO = (ref: any) => genericWordSign(ref);
export const GOODBYE = (ref: any) => genericWordSign(ref);
export const PLEASE = (ref: any) => genericWordSign(ref);
export const THANK_YOU = (ref: any) => genericWordSign(ref);
export const WATER = (ref: any) => genericWordSign(ref);
export const FOOD = (ref: any) => genericWordSign(ref);
export const HELP = (ref: any) => genericWordSign(ref);
export const FRIEND = (ref: any) => genericWordSign(ref);
export const SCHOOL = (ref: any) => genericWordSign(ref);
export const FAMILY = (ref: any) => genericWordSign(ref);
export const LOVE = (ref: any) => genericWordSign(ref);
export const MOTHER = (ref: any) => genericWordSign(ref);
export const FATHER = (ref: any) => genericWordSign(ref);
export const YES = (ref: any) => genericWordSign(ref);
export const NO = (ref: any) => genericWordSign(ref);
