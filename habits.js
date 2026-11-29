export function localDay(date) {
  return [date.getFullYear(), String(date.getMonth()+1).padStart(2,'0'), String(date.getDate()).padStart(2,'0')].join('-');
}
export function occasion(date,birthday) {
  const day=localDay(date).slice(5);
  if(day===birthday?.slice(5))return 'birthday';
  return {'02-21':'remembrance','04-14':'newyear','10-31':'halloween','12-16':'victory','12-25':'christmas'}[day];
}
export function weatherCare(data,w,now) {
  if(!Number.isFinite(w?.temperature_2m)||!Number.isFinite(w?.weather_code))return;
  const day=localDay(new Date(now));
  if(data.illDay!==day && !(data.restUntil>now) && (w.weather_code>=51||w.temperature_2m>=36||w.temperature_2m<=10)){
    data.illDay=day;data.restUntil=now+45*60000;
  }
}
export function soothe(data,now) {
  if(data.restUntil>now&&now-(data.lastCareAt||0)>=12000){
    data.restUntil=Math.max(now,data.restUntil-5*60000);data.lastCareAt=now;
  }
}
export const scripts={
 fishing:['look','rest','shock','happy'],piano:['look','play','happy','rest'],
 read:['look','look','rest'],paint:['look','play','tender'],nap:['bored','sleep','rest'],
 stretch:['rest','shock','happy'],snack:['look','happy','rest'],
 birthday:['shock','play','happy'],remembrance:['look','rest','tender'],
 newyear:['look','play','happy'],victory:['rest','shock','happy'],
 halloween:['look','shock','play'],christmas:['look','tender','happy']
};
export function dailyScript(icon){
  return ({'🎹':'piano','⚽':'fishing','🎨':'paint','💤':'nap','🌙':'nap','🏋️':'stretch','🥪':'snack','🍜':'snack','🍲':'snack','☕':'snack'})[icon]||'read';
}
