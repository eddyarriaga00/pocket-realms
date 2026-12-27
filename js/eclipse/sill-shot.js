// Both farewell shots stay on the open side of each actor, never down the line of the arms.
export function farewellShot(room,keeper,house,focused){
  // Hold on the child until the second tap has landed. A restored reply has no tap to wait for.
  const answered=house.replySpan!=null&&(house.knockAt==null||house.replySpan-house.farewellTime>=.3);
  if(answered&&keeper){
    const x=room.x+keeper.x+Math.sin(keeper.yaw)*.22,y=room.y+keeper.z+Math.cos(keeper.yaw)*.22;
    return {id:'elias-last-look',at:{x,y},yaw:keeper.yaw+.82,dist:2.05,pitch:.155,y:focused?.94:.81,snap:true};
  }
  return {id:'sill-knock',at:{x:room.x+10,y:room.y+.61},yaw:.86,dist:2.05,pitch:.34,y:focused?1.6:1.36,snap:true};
}
