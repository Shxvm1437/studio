/**
 * @fileOverview Sets the default pose for the 3D avatar bones.
 */

export const defaultPose = (ref: any) => {
  if (!ref.avatar) return;
  ref.avatar.traverse((child: any) => {
    if (child.isBone) {
      child.rotation.set(0, 0, 0);
    }
  });
};
