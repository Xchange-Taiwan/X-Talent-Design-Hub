// #997 review data never starts a new account or replaces a saved account.
export function welcomeSample(profile, example) {
  const cases = {
  "long": [
    "React Server Components 與 Next.js App Router 的資料流設計與效能調校",
    "TypeScript",
    "Next.js",
    "Figma",
    "使用者研究",
    "效能優化"
  ],
  "many": [
    "React",
    "TypeScript",
    "Next.js",
    "軟體測試",
    "效能優化",
    "Figma",
    "使用者研究",
    "Node.js",
    "GraphQL",
    "Docker",
    "Kubernetes",
    "System Design"
  ]
};
  if (example === 'long' || example === 'many') return {...profile, want_skill:cases[example]};
  if (example === 'multi') return {...profile, directions:['前端工程師','UI/UX 設計師','產品經理','後端工程師'], want_skill:['JavaScript','TypeScript','Next.js','Figma','使用者研究','效能優化'],want_topic:['作品集檢視','模擬面試','職涯規劃','程式碼審查'],about:'',jobs:[]};
  if (example === 'no-about') return {...profile,about:''};
  if (example === 'no-skills') return {...profile,want_skill:[]};
  if (example === 'long-name') return {...profile,name:'陳大明 Alexander Chen',jobs:[{...profile.jobs[0],title:'Senior Frontend Engineer, Design Systems & Accessibility',organization:'Startup Studio International Technology Laboratory'}]};
  if (!['minimal','location','years'].includes(example)) return profile;
  return {...profile, jobs:[], education:[], about:'', region:example==='location'?profile.region:'', years:example==='years'?profile.years:'', industry:'',want_skill:[],want_topic:[],directions:[],links:{}};
}
