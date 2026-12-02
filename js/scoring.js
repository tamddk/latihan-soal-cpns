export const SCORING={correctPoint:5,target:{TWK:65,TIU:80,TKP:166}};
export function scoreExam(data,answers){
 const out={TWK:{score:0,correct:0,answered:0,total:data.TWK.questions.length},TIU:{score:0,correct:0,answered:0,total:data.TIU.questions.length},TKP:{score:0,correct:0,answered:0,total:data.TKP.questions.length}};
 let correct=0,answered=0;
 for(const cat of ["TWK","TIU","TKP"]){
  data[cat].questions.forEach(q=>{
   const a=answers[q.idKey]; if(a) {answered++;out[cat].answered++}
   if(cat==="TKP"){if(a)out[cat].score+=Number(q.options[a]?.score||0)}
   else if(a&&a===q.answer){out[cat].score+=SCORING.correctPoint;out[cat].correct++;correct++}
  });
 }
 const total=out.TWK.score+out.TIU.score+out.TKP.score;
 return {total,answered,blank:110-answered,correct,sections:out,percentage:Math.round(answered/110*100)};
}
