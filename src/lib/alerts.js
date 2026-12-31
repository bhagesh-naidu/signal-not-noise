
export const mockAlerts=[
{id:1,severity:'high',type:'Flood',area:'Ongole',message:{en:'Water is rising near low roads. Move to higher ground.',te:'తక్కువ రోడ్ల దగ్గర నీరు పెరుగుతోంది. ఎత్తైన ప్రదేశానికి వెళ్లండి.',hi:'निचली सड़कों के पास पानी बढ़ रहा है। ऊंची जगह जाएं।'},action:'Avoid underpasses. Carry medicines and phone charger.',role:'resident',x:0.62,y:0.72,issuedMinutesAgo:0},
{id:2,severity:'medium',type:'Air quality',area:'Vijayawada',message:{en:'Air quality is poor. Wear a mask outside.',te:'గాలి నాణ్యత తక్కువగా ఉంది. బయట మాస్క్ ధరించండి.',hi:'हवा की गुणवत्ता खराब है। बाहर मास्क पहनें।'},action:'Keep windows closed if breathing feels hard.',role:'resident',x:0.45,y:0.45,issuedMinutesAgo:35},
{id:3,severity:'low',type:'Space weather',area:'Orbit watch',message:{en:'Solar activity may affect GPS for a short time.',te:'సౌర కార్యాచరణ కొంతసేపు GPSను ప్రభావితం చేయవచ్చు.',hi:'सौर गतिविधि कुछ समय के लिए GPS प्रभावित कर सकती है।'},action:'Download maps before travel.',role:'coordinator',x:0.78,y:0.2,issuedMinutesAgo:90}];
export const severityRank={high:0,medium:1,low:2};
export function sortAlerts(a){return [...a].sort((x,y)=>severityRank[x.severity]-severityRank[y.severity])}
export function aqiLabel(v){if(v==null)return'Unknown';if(v<=50)return'Good';if(v<=100)return'Okay';if(v<=150)return'Poor for sensitive people';return'Poor'}
