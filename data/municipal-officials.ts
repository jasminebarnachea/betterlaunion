export type MunicipalOfficial={name:string;role:string;photo?:string};

const mayors:Record<string,string>={
  "san-fernando-city":"Hermenegildo A. Gualberto",agoo:"Frank O. Sibuma",aringay:"Benjamin O. Sibuma",bacnotan:"Divina C. Fontanilla",bagulin:"Virgilio C. Flor",balaoan:"Carlo Castor U. Concepcion",bangar:"Joy Pinzon-Merin",bauang:"Maria Clarissa T. Lee",burgos:"Delfin C. Comedis, Jr.",caba:"Genefer Bulao-Madriaga",luna:"Gary N. Pinzon",naguilian:"Nieri T. Flores",pugo:"Geralyn G. Bulao",rosario:"Bellarmin A. Flores II","san-gabriel":"Lany B. Carbonell","san-juan":"Mariquita P. Ortega",santol:"Maria Theresa Lynn W. Senen","santo-tomas":"Severino C. Carbonell",sudipen:"Wendy Joy A. Dengayan",tubao:"Jonalyn G. Fontanilla-Piayas"
};

const viceMayors:Record<string,string>={
  "san-fernando-city":"Pablo C. Ortega",aringay:"Charito Sibuma-Yu"
};

export function officialsFor(slug:string):MunicipalOfficial[]{return [
  {name:mayors[slug]||"Office of the Mayor",role:slug==="san-fernando-city"?"City Mayor":"Municipal Mayor"},
  {name:viceMayors[slug]||"Office of the Vice Mayor",role:slug==="san-fernando-city"?"City Vice Mayor":"Municipal Vice Mayor"}
]}

export function governmentUrl(slug:string){return slug==="san-fernando-city"?"https://launion.gov.ph/city-of-san-fernando/":`https://launion.gov.ph/municipality-of-${slug}/`}
