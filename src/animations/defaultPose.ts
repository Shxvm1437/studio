/**
 * @fileOverview Sets the default pose for the 3D avatar bones based on user provided rotations.
 */

export const defaultPose = (ref: any) => {
    if (!ref.characters) {
        ref.characters = [];
    }
    
    ref.characters.push(' ');
    let animations: any[] = [];
    
    // Bone rotation sequences provided by user
    animations.push(["mixamorigNeck", "rotation", "x", Math.PI/12, "+"]);
    animations.push(["mixamorigLeftArm", "rotation", "z", -Math.PI/3, "-"]);
    animations.push(["mixamorigLeftForeArm", "rotation", "y", -Math.PI/1.5, "-"]);
    animations.push(["mixamorigRightArm", "rotation", "z", Math.PI/3, "+"]);
    animations.push(["mixamorigRightForeArm", "rotation", "y", Math.PI/1.5, "+"]);
    
    ref.animations.push(animations);

    if (ref.pending === false) {
      ref.pending = true;
      // Trigger animation loop
      if (typeof ref.animate === 'function') {
        ref.animate();
      }
    }
};
