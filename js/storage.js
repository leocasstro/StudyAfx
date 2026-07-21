// ═══════════════════════════════════════════════
//  STORAGE (genérico)
//
//  Hoje toda a aplicação persiste dados no localStorage do
//  navegador. Esta função é o ÚNICO ponto de acesso a dados em
//  todo o app — nenhum outro módulo usa localStorage diretamente.
//
//  Isso é proposital: quando o StudyAFX virar um SaaS com backend
//  (API + banco de dados + contas de usuário reais), basta trocar
//  a implementação de save/load aqui por chamadas fetch() para a
//  API, mantendo a mesma assinatura de função. Nenhum outro
//  arquivo do projeto precisará ser alterado.
// ═══════════════════════════════════════════════
const save = (k,v) => localStorage.setItem(k, JSON.stringify(v));
const load = (k,def) => { try{ const v=localStorage.getItem(k); return v!==null?JSON.parse(v):def; }catch(e){ return def; } };

// ═══════════════════════════════════════════════
//  USUÁRIO (hoje local; no SaaS futuro vem da sessão autenticada)
//
//  currentUser hoje é fixo ('local') porque os dados ficam apenas
//  neste navegador. No futuro SaaS, currentUser deve receber o ID
//  do usuário autenticado (ex: vindo de um JWT ou de uma sessão),
//  e userKey() pode virar parte da URL/params de uma chamada de API
//  em vez de um prefixo de chave do localStorage.
// ═══════════════════════════════════════════════
const currentUser = 'local';
function userKey(name){ return `safx_${currentUser}_${name}`; }

