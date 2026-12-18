// In bind space +Y runs from the wrist into the glove. Keep this in
// bone coordinates so youth, glove size and room scale apply exactly once.
export function palmLocal(out){
  return out.set(0,.09,.02);
}
export function palmWorld(hand,out){
  return hand.localToWorld(palmLocal(out));
}
