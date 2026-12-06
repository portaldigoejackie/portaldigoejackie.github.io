/* DJ Bot 2.0 — motor do chatbot do Digo&Jackie Play
   Regra: o cérebro é o JSON (dados/djbot.json). Este arquivo é só o motor.
   Sem IA, sem dependências além do Bootstrap da página e dos IDs já existentes.
   Conteúdo dinâmico (títulos e categorias) vem SEMPRE do catálogo ao vivo,
   nunca fixado aqui nem no JSON. Se o fetch do JSON falhar, usa a cópia
   embutida abaixo (DJBOT_EMBEDDED), gerada a partir do mesmo djbot.json. */
(() => {
  "use strict";

  var BOT_JSON_URL = "dados/djbot.json";
  var CATALOG_URL = "https://portaldigoejackie.github.io/catalogo_digoejackie.json";
  var FALLBACK_THUMBNAIL = "https://placehold.co/640x360/202039/ffffff?text=Digo%26Jackie+Play";

  /* Cópia embutida de dados/djbot.json — usada só se o fetch falhar. */
  var DJBOT_EMBEDDED = {"acoes_dinamicas": {"abrir_catalogo_todos": {"descricao": "Abre o modal com todos os vídeos do catálogo e rola até #catalogo.", "origem": "catalogo_digoejackie.json"}, "abrir_categoria": {"descricao": "Abre o modal com todos os vídeos de uma categoria (o mesmo modal da página) e rola até o catálogo.", "origem": "catalogo_digoejackie.json"}, "buscar_dinamico": {"descricao": "Busca parcial no catálogo ao vivo (títulos E nomes de categoria), sem fixar títulos no JSON. Mostra até 5 resultados como botões que abrem o player.", "limite_resultados": 5, "origem": "catalogo_digoejackie.json", "pontuacao_resultado": "titulo exato vale mais; depois título parcial; depois nome da categoria"}, "listar_categorias": {"descricao": "Lista as categorias que existem HOJE no catálogo, com a contagem de vídeos de cada uma. Os nomes vêm do catálogo, não do JSON do bot.", "origem": "catalogo_digoejackie.json"}, "navegar_secao": {"descricao": "Rola a página até #inicio, #explorar, #catalogo ou #sobre, conforme a palavra usada na mensagem.", "secoes": ["#inicio", "#explorar", "#catalogo", "#sobre"]}, "sortear_video": {"descricao": "Sorteia um vídeo público do catálogo inteiro. Se houver uma última categoria ou busca, sorteia dentro dela primeiro.", "origem": "catalogo_digoejackie.json"}}, "config": {"catalogo_url": "https://portaldigoejackie.github.io/catalogo_digoejackie.json", "fallback": "Hmm, não achei nada com esse nome por aqui. Mas olha o que posso fazer por você: {sugestoes}. Ou digita um tema, por exemplo: misterios, cinema ou espaco.", "limiar": 10, "nome": "DJ Bot", "portal_url": "https://portaldigoejackie.github.io/", "saudacao": "Opa! Eu sou o DJ Bot, o assistente do Digo&Jackie Play. Posso te ajudar a achar um vídeo, conhecer as categorias ou te surpreender com algo novo. O que você quer assistir hoje?", "versao": "2.0.0", "youtube_url": "https://www.youtube.com/"}, "fluxos": {"buscar_guiada": {"descricao": "1) O visitante diz um tema. 2) O bot mostra até 5 resultados. 3) O visitante toca num vídeo para assistir, pede 'outro' para ver mais resultados, ou muda o tema.", "passos": ["perguntar_tema", "mostrar_top_5", "abrir_video_ou_mostrar_mais"]}, "navegacao_guiada": {"descricao": "1) O visitante diz para onde quer ir. 2) O bot rola até a seção e oferece categorias ou um vídeo aleatório.", "passos": ["perguntar_destino", "rolar_para_secao", "oferecer_categorias_ou_aleatorio"]}, "surpreenda": {"descricao": "1) O visitante pede para ser surpreendido. 2) O bot sorteia um vídeo e mostra o título e a categoria. 3) 'Outro' sorteia de novo, de preferência na mesma categoria.", "passos": ["sortear_video", "mostrar_titulo_e_categoria", "outro_ou_assistir"]}}, "intencoes": [{"acao": "saudar", "botoes": [{"rotulo": "Ver categorias", "texto": "quais categorias tem?"}, {"rotulo": "Me surpreenda", "texto": "me surpreenda"}, {"rotulo": "Buscar um vídeo", "texto": "quero buscar um vídeo"}], "exemplos": ["oi", "ola", "opa", "eai", "bom dia", "boa tarde", "boa noite", "hey", "hello"], "id": "saudacao", "palavras_chave": ["oi", "ola", "opa", "eai", "bom dia", "boa tarde", "boa noite", "hey"], "prioridade": 8, "resposta": "Opa! Que bom te ver por aqui. Eu sou o DJ Bot. Quer que eu mostre as categorias, busque um vídeo por tema ou te surpreenda com um vídeo aleatório?", "sinonimos": ["olá", "eae", "salve", "opa!"]}, {"acao": "mostrar_ajuda", "botoes": [{"rotulo": "Ver categorias", "texto": "quais categorias tem?"}, {"rotulo": "Me surpreenda", "texto": "me surpreenda"}, {"rotulo": "Abrir catálogo", "texto": "abrir catálogo completo"}], "exemplos": ["ajuda", "o que voce faz", "o que voce pode fazer", "como funciona", "me ajuda", "comandos", "o que posso perguntar"], "id": "ajuda", "palavras_chave": ["ajuda", "ajudar", "comandos", "funciona", "pode fazer", "o que voce faz"], "prioridade": 8, "resposta": "Claro! Eu posso:\n\n• Mostrar as categorias do catálogo\n• Buscar um vídeo por tema ou por parte do título — não precisa digitar o nome exato\n• Te surpreender com um vídeo aleatório\n• Abrir o catálogo completo\n• Te levar para o início, para explorar, para o catálogo ou para a seção Sobre o Play\n\nÉ só escrever como você falaria, por exemplo: \"quero ver um vídeo de mistérios\".", "sinonimos": ["help", "como usar", "como funciona o bot", "o que vc faz"]}, {"acao": "listar_categorias", "botoes": [{"rotulo": "Me surpreenda", "texto": "me surpreenda"}, {"rotulo": "Abrir catálogo", "texto": "abrir catálogo completo"}], "exemplos": ["quais categorias tem", "ver categorias", "mostrar categorias", "categorias disponiveis", "que categorias tem", "lista de categorias", "temas"], "id": "categorias", "palavras_chave": ["categoria", "categorias", "temas", "tema", "assuntos", "secoes"], "prioridade": 9, "resposta": "Temos {total_categorias} categorias no catálogo, com {total_videos} vídeos no total. Escolhe uma para ver os vídeos dela:", "sinonimos": ["categorias disponíveis", "quais temas", "o que tem no catalogo", "tipos de video"]}, {"acao": "buscar_dinamico", "botoes": [{"rotulo": "Me surpreenda", "texto": "me surpreenda"}, {"rotulo": "Ver categorias", "texto": "quais categorias tem?"}], "exemplos": ["quero ver um video de misterios", "buscar video", "procurar video", "tem video sobre espaco", "quero assistir um filme", "video de cinema", "achar um video", "pesquisar video", "quero ver algo de historia"], "id": "buscar_video", "palavras_chave": ["video", "videos", "ver", "assistir", "buscar", "procurar", "achar", "pesquisar", "sobre", "misterio", "misterios", "cinema", "filme", "filmes", "espaco", "espacial", "historia", "historias", "curiosidade", "curiosidades", "teoria", "teorias", "shorts", "curto"], "prioridade": 9, "resposta": "Busquei por \"{termo}\" e achei {total_resultados} resultado(s). Toca em um para assistir:", "sinonimos": ["quero assistir", "tem algum video", "mostra um video", "procura pra mim", "sugere um video"]}, {"acao": "sortear_video", "botoes": [{"rotulo": "Outro, por favor", "texto": "outro"}, {"rotulo": "Ver categorias", "texto": "quais categorias tem?"}, {"rotulo": "Abrir catálogo", "texto": "abrir catálogo completo"}], "exemplos": ["me surpreenda", "surpreenda-me", "video aleatorio", "qualquer video", "escolhe um video pra mim", "nao sei o que assistir", "me indica um video", "sorteia um video", "aleatorio"], "id": "video_aleatorio", "palavras_chave": ["surpreenda", "surpreender", "aleatorio", "aleatoria", "qualquer", "sorteia", "sortear", "indica", "indicacao", "nao sei o que assistir"], "prioridade": 9, "resposta": "Boa! Girei a roleta e caiu este aqui: \"{video_titulo}\", da categoria {categoria}. Quer assistir?", "sinonimos": ["me surpreende", "escolhe por mim", "qualquer coisa", "tanto faz", "me mostra algo novo"]}, {"acao": "abrir_catalogo_todos", "botoes": [{"rotulo": "Me surpreenda", "texto": "me surpreenda"}, {"rotulo": "Ver categorias", "texto": "quais categorias tem?"}], "exemplos": ["abrir catalogo completo", "ver todos", "mostrar tudo", "catalogo completo", "ver todos os videos", "abrir o catalogo", "mostrar todos"], "id": "ver_todos", "palavras_chave": ["catalogo", "todos", "tudo", "completo", "ver todos", "mostrar tudo"], "prioridade": 9, "resposta": "Abrindo o catálogo completo para você: são {total_videos} vídeos em {total_categorias} categorias. É só rolar e escolher o seu.", "sinonimos": ["todo o catalogo", "todos os videos", "abrir tudo", "ver tudo"]}, {"acao": "rolar_para_sobre", "botoes": [{"rotulo": "Ver categorias", "texto": "quais categorias tem?"}, {"rotulo": "Me surpreenda", "texto": "me surpreenda"}, {"rotulo": "Ir para o Portal", "texto": "ir para o portal"}], "exemplos": ["o que e o digo e jackie play", "sobre o play", "o que e o play", "me conta sobre o play", "o que tem aqui", "sobre o site"], "id": "sobre_play", "palavras_chave": ["sobre", "play", "o que e", "site", "plataforma"], "prioridade": 8, "resposta": "O Digo&Jackie Play é o seu universo de entretenimento: cinema, curiosidades, histórias, mistérios e muito mais. É um espaço para descobrir conteúdos, explorar histórias e aproveitar o melhor do entretenimento. Quer que eu te leve para a seção Sobre o Play ou já quer escolher um vídeo?", "sinonimos": ["o que é o Play", "fala do Play", "o que é isso aqui"]}, {"acao": "abrir_link_portal", "botoes": [{"rotulo": "Ver categorias", "texto": "quais categorias tem?"}, {"rotulo": "Me surpreenda", "texto": "me surpreenda"}], "exemplos": ["ir para o portal", "abrir o portal", "portal digo e jackie", "site principal", "pagina principal", "voltar ao portal"], "id": "ir_portal", "palavras_chave": ["portal", "pagina principal", "site principal"], "prioridade": 8, "resposta": "O Portal Digo&Jackie é a página principal, com notícias, curiosidades e mais conteúdos. Aqui está: {portal}", "sinonimos": ["portal Digo&Jackie", "acessar o portal", "ir pro portal"]}, {"acao": "abrir_link_youtube", "botoes": [{"rotulo": "Ver categorias", "texto": "quais categorias tem?"}, {"rotulo": "Me surpreenda", "texto": "me surpreenda"}], "exemplos": ["youtube", "canal no youtube", "ver no youtube", "abrir youtube", "onde assisto no youtube"], "id": "youtube", "palavras_chave": ["youtube", "canal"], "prioridade": 8, "resposta": "Os vídeos do Play são vídeos do YouTube, abertos aqui mesmo no player da página. Se quiser abrir o YouTube, é aqui: {youtube}", "sinonimos": ["yt", "YouTube Digo&Jackie", "assistir no YouTube"]}, {"acao": "reabrir_bot", "botoes": [{"rotulo": "Ir para o Portal", "texto": "ir para o portal"}, {"rotulo": "Ver categorias", "texto": "quais categorias tem?"}, {"rotulo": "Me surpreenda", "texto": "me surpreenda"}], "exemplos": ["falar com voces", "contato", "falar com o digo e jackie", "como falo com voces", "falar com alguem", "entrar em contato", "falar com o bot", "chamar o dj bot"], "id": "contato", "palavras_chave": ["contato", "falar", "conversar", "atendimento", "suporte"], "prioridade": 8, "resposta": "Você já está falando comigo, o DJ Bot! Por aqui eu te ajudo a navegar no Play e a achar vídeos. Para conhecer mais conteúdos e o Portal Digo&Jackie, é só pedir \"ir para o portal\". Quer que eu te mostre as categorias?", "sinonimos": ["falar com vocês", "entrar em contato", "como falo com o Digo&Jackie"]}, {"acao": "agradecer", "botoes": [{"rotulo": "Me surpreenda", "texto": "me surpreenda"}, {"rotulo": "Ver categorias", "texto": "quais categorias tem?"}], "exemplos": ["obrigado", "obrigada", "valeu", "brigado", "muito obrigado", "agradeco"], "id": "agradecimento", "palavras_chave": ["obrigado", "obrigada", "valeu", "brigado", "agradeço", "agradeco"], "prioridade": 7, "resposta": "Por nada! Foi um prazer te ajudar. Se quiser mais uma dica, é só pedir um vídeo aleatório ou me dizer um tema. Bom play!", "sinonimos": ["vlw", "brigadão", "muito obrigado!"]}, {"acao": "despedir", "botoes": [{"rotulo": "Me surpreenda", "texto": "me surpreenda"}, {"rotulo": "Ver categorias", "texto": "quais categorias tem?"}], "exemplos": ["tchau", "adeus", "ate mais", "ate logo", "flw", "vou sair", "xau"], "id": "despedida", "palavras_chave": ["tchau", "adeus", "ate mais", "ate logo", "flw", "xau"], "prioridade": 7, "resposta": "Tchau! Volte sempre que quiser descobrir algo novo no Digo&Jackie Play. O próximo play é seu!", "sinonimos": ["falou", "até mais!", "vou nessa"]}, {"acao": "apresentar_play", "botoes": [{"rotulo": "Ir para o Portal", "texto": "ir para o portal"}, {"rotulo": "Ver categorias", "texto": "quais categorias tem?"}, {"rotulo": "Me surpreenda", "texto": "me surpreenda"}], "exemplos": ["quem sao digo e jackie", "quem e o digo", "quem e a jackie", "quem faz o canal", "quem sao voces", "sobre o digo e jackie"], "id": "quem_sao_digo_jackie", "palavras_chave": ["quem sao", "quem e", "digo", "jackie"], "prioridade": 8, "resposta": "O Digo&Jackie Play é o espaço de vídeos do Digo&Jackie: cinema, curiosidades, histórias, mistérios e muito mais, reunidos num só lugar para você explorar. Para conhecer a página principal e mais conteúdos, acesse o Portal: {portal}", "sinonimos": ["quem são vocês", "quem é o Digo", "quem é a Jackie"]}, {"acao": "navegar_secao", "botoes": [{"rotulo": "Ver categorias", "texto": "quais categorias tem?"}, {"rotulo": "Me surpreenda", "texto": "me surpreenda"}], "exemplos": ["ir para o inicio", "voltar ao inicio", "ir para explorar", "ir para o catalogo", "ir para sobre", "me leva para o catalogo", "mostrar o inicio"], "id": "navegar", "palavras_chave": ["inicio", "explorar", "catalogo", "sobre", "ir para", "me leva", "voltar"], "prioridade": 8, "resposta": "Te levando para lá agora. {destino}", "sinonimos": ["leva-me ao catálogo", "ir pro começo", "mostra o catálogo"]}, {"acao": "fallback", "botoes": [{"rotulo": "Ver categorias", "texto": "quais categorias tem?"}, {"rotulo": "Me surpreenda", "texto": "me surpreenda"}, {"rotulo": "O que você faz?", "texto": "ajuda"}], "exemplos": [], "id": "fallback", "palavras_chave": [], "prioridade": 0, "resposta": "Hmm, não achei nada com esse nome por aqui. Mas olha o que posso fazer por você: {sugestoes}. Ou digita um tema, por exemplo: misterios, cinema ou espaco.", "sinonimos": []}], "sugestoes_rapidas": ["Quais categorias tem?", "Me surpreenda", "Quero ver um vídeo de mistérios", "Abrir catálogo completo", "O que é o Digo&Jackie Play?"]};

  var brain = DJBOT_EMBEDDED || null;
  var catalog = { categorias: [] };
  var catalogLoaded = false;

  var ctx = {
    lastCategoryIndex: null,
    lastCategoryName: "",
    lastSearchTerm: "",
    lastSearchResults: [],
    lastSearchOffset: 0,
    lastRandomId: ""
  };

  var el = {
    window: document.getElementById("djWindow"),
    launcher: document.getElementById("djLauncher"),
    close: document.getElementById("djClose"),
    messages: document.getElementById("djMessages"),
    form: document.getElementById("djForm"),
    input: document.getElementById("djInput"),
    categoryModal: document.getElementById("categoryModal"),
    categoryTitle: document.getElementById("categoryModalTitle"),
    categoryCount: document.getElementById("categoryModalCount"),
    categoryVideos: document.getElementById("categoryModalVideos"),
    playerModal: document.getElementById("playerModal"),
    playerFrame: document.getElementById("playerFrame"),
    playerTitle: document.getElementById("playerTitle")
  };

  if (!el.window || !el.messages || !el.form || !el.input) return;

  var categoryModal = null;
  var playerModal = null;
  try {
    if (window.bootstrap && el.categoryModal) categoryModal = new bootstrap.Modal(el.categoryModal);
    if (window.bootstrap && el.playerModal) playerModal = new bootstrap.Modal(el.playerModal);
  } catch (e) { /* sem Bootstrap, os modais simplesmente não abrem */ }

  /* ---------- utilitários ---------- */

  function escapeHTML(value) {
    return String(value == null ? "" : value).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#039;" }[c];
    });
  }

  function linkify(escaped) {
    return escaped.replace(/(https?:\/\/[^\s<]+)/g, function (url) {
      return '<a href="' + url + '" target="_blank" rel="noopener noreferrer" style="color:#45d9e8;text-decoration:underline;">' + url + "</a>";
    });
  }

  function normalizeText(text) {
    return String(text || "")
      .toLocaleLowerCase("pt-BR")
      .normalize("NFD").replace(/[̀-ͯ]/g, "")
      .replace(/[^\w\s]/g, " ")
      .replace(/\s+/g, " ").trim();
  }

  function phraseIn(haystack, phrase) {
    if (!phrase) return false;
    if (haystack === phrase) return true;
    return haystack.indexOf(" " + phrase + " ") >= 0 ||
      haystack.indexOf(phrase + " ") === 0 ||
      haystack.endsWith(" " + phrase);
  }

  function getVideoId(video) {
    if (!video) return "";
    var raw = String(video.id || video.url || "").trim();
    if (/^[a-zA-Z0-9_-]{11}$/.test(raw)) return raw;
    try {
      var url = new URL(raw);
      if (url.hostname.indexOf("youtu.be") >= 0) return url.pathname.replace("/", "").slice(0, 11);
      if (url.searchParams.get("v")) return url.searchParams.get("v").slice(0, 11);
      var m = url.pathname.match(/\/(?:embed|shorts)\/([a-zA-Z0-9_-]{11})/);
      return m ? m[1] : "";
    } catch (e) { return ""; }
  }

  function getThumbnail(video) {
    var id = getVideoId(video);
    var supplied = video.thumbnail || "";
    if (supplied && /^https?:\/\//i.test(supplied)) return supplied;
    return id ? "https://i.ytimg.com/vi/" + id + "/hqdefault.jpg" : FALLBACK_THUMBNAIL;
  }

  function isPublic(video) {
    if (video.publico === false || video.public === false) return false;
    var status = String(video.status || "").toLowerCase();
    return ["privado", "private", "excluido", "excluído", "indisponivel", "indisponível"].indexOf(status) < 0;
  }

  function getCategoryName(category) {
    return category.nome || category.name || "Sem categoria";
  }

  function getCategoryVideos(category) {
    var videos = Array.isArray(category.videos) ? category.videos : [];
    return videos.filter(function (v) { return isPublic(v) && getVideoId(v); });
  }

  function getAllVideos() {
    var out = [];
    catalog.categorias.forEach(function (category) {
      getCategoryVideos(category).forEach(function (video) {
        out.push({ video: video, categoryName: getCategoryName(category), categoryIndex: catalog.categorias.indexOf(category) });
      });
    });
    return out;
  }

  function totalVideos() { return getAllVideos().length; }

  /* ---------- mensagens ---------- */

  function scrollBot() { el.messages.scrollTop = el.messages.scrollHeight; }

  function addBotMessage(text, type) {
    var message = document.createElement("div");
    message.className = "dj-message" + (type === "user" ? " user" : "");
    String(text || "").split(/\n\s*\n/).filter(Boolean).forEach(function (paragraph) {
      var p = document.createElement("p");
      p.innerHTML = linkify(escapeHTML(paragraph)).replace(/\n/g, "<br>");
      message.appendChild(p);
    });
    el.messages.appendChild(message);
    scrollBot();
    return message;
  }

  function addQuickButtons(buttons) {
    if (!buttons || !buttons.length) return;
    var message = document.createElement("div");
    message.className = "dj-message";
    var actions = document.createElement("div");
    actions.className = "dj-quick-actions";
    buttons.forEach(function (b) {
      var btn = document.createElement("button");
      btn.type = "button";
      btn.textContent = b.rotulo || b.texto || b.label || "Continuar";
      if (b.texto) { btn.dataset.action = "enviar"; btn.dataset.texto = b.texto; }
      else if (b.acao) { btn.dataset.action = b.acao; }
      if (b.categoryIndex != null) btn.dataset.categoryIndex = b.categoryIndex;
      if (b.videoId) { btn.dataset.action = "assistir"; btn.dataset.videoId = b.videoId; btn.dataset.videoTitle = b.videoTitle || ""; }
      actions.appendChild(btn);
    });
    message.appendChild(actions);
    el.messages.appendChild(message);
    scrollBot();
  }

  function showTyping() {
    var t = document.createElement("div");
    t.className = "dj-message dj-typing";
    t.textContent = "DJ Bot está digitando…";
    el.messages.appendChild(t);
    scrollBot();
    return t;
  }

  function fillTemplate(text, map) {
    var out = String(text || "");
    Object.keys(map || {}).forEach(function (k) {
      out = out.split("{" + k + "}").join(String(map[k]));
    });
    return out;
  }

  function intentById(id) {
    if (!brain || !brain.intencoes) return null;
    for (var i = 0; i < brain.intencoes.length; i++) {
      if (brain.intencoes[i].id === id) return brain.intencoes[i];
    }
    return null;
  }

  /* ---------- pontuação de intenções (regras do JSON) ---------- */

  function scoreIntent(intent, norm) {
    if (!intent || intent.id === "fallback") return -1;
    var score = 0;
    var exemplos = (intent.exemplos || []).concat(intent.sinonimos || []);
    exemplos.forEach(function (ex) {
      var exn = normalizeText(ex);
      if (!exn) return;
      if (norm === exn) score += 20;
      else if (phraseIn(norm, exn)) score += 20;
      else if (exn.length >= 4 && norm.indexOf(exn) >= 0) score += 10;
    });
    (intent.palavras_chave || []).forEach(function (kw) {
      var kwn = normalizeText(kw);
      if (!kwn) return;
      if (phraseIn(norm, kwn) || norm === kwn) score += 10;
      else {
        var words = norm.split(" ");
        var partial = words.some(function (w) {
          return w.length >= 4 && kwn.length >= 4 && (w.indexOf(kwn) >= 0 || kwn.indexOf(w) >= 0);
        });
        if (partial) score += 5;
      }
    });
    return score;
  }

  function pickIntent(norm) {
    var best = null, bestScore = -1;
    (brain.intencoes || []).forEach(function (intent) {
      var s = scoreIntent(intent, norm);
      if (s > bestScore || (s === bestScore && best && (intent.prioridade || 0) > (best.prioridade || 0))) {
        best = intent; bestScore = s;
      }
    });
    var limiar = (brain.config && brain.config.limiar != null) ? brain.config.limiar : 10;
    if (!best || bestScore < limiar) return { intent: intentById("fallback"), score: bestScore };
    return { intent: best, score: bestScore };
  }

  function closestIntents(norm, n) {
    var scored = (brain.intencoes || [])
      .filter(function (i) { return i.id !== "fallback"; })
      .map(function (i) { return { intent: i, score: scoreIntent(i, norm) }; })
      .filter(function (x) { return x.score > 0; })
      .sort(function (a, b) { return b.score - a.score || (b.intent.prioridade || 0) - (a.intent.prioridade || 0); });
    return scored.slice(0, n || 3).map(function (x) { return x.intent; });
  }

  /* ---------- busca dinâmica no catálogo ---------- */

  function extractSearchTerm(norm, raw) {
    var prefixes = [
      "quero ver um video de", "quero ver um video sobre", "quero ver video de",
      "quero ver um video", "quero ver video", "quero assistir um video de",
      "quero assistir", "quero ver", "buscar um video de", "buscar video de",
      "buscar video sobre", "buscar um video", "buscar video", "procurar um video de",
      "procurar video de", "procurar um video", "procurar video", "tem algum video de",
      "tem algum video sobre", "tem video de", "tem video sobre", "tem video",
      "mostra um video de", "me mostra um video de", "sugere um video de",
      "video de", "video sobre", "videos de", "assistir", "buscar", "procurar", "achar", "pesquisar"
    ];
    var term = norm;
    prefixes.forEach(function (p) {
      if (term.indexOf(p) === 0) term = term.slice(p.length).trim();
    });
    term = term.replace(/^(um|uma|o|a|os|as|de|sobre|do|da|dos|das|em|no|na)\s+/g, "").trim();
    return term || norm;
  }

  function searchCatalog(term) {
    var normTerm = normalizeText(term);
    if (!normTerm) return [];
    var words = normTerm.split(" ").filter(function (w) { return w.length > 1; });
    var results = [];
    catalog.categorias.forEach(function (category, ci) {
      var catName = getCategoryName(category);
      var catNorm = normalizeText(catName);
      var catScore = 0;
      if (catNorm.indexOf(normTerm) >= 0 || normTerm.indexOf(catNorm) >= 0) catScore += 25;
      words.forEach(function (w) { if (catNorm.indexOf(w) >= 0) catScore += 5; });
      getCategoryVideos(category).forEach(function (video) {
        var titleNorm = normalizeText(video.title || "");
        var score = catScore;
        if (titleNorm.indexOf(normTerm) >= 0) score += 30;
        words.forEach(function (w) { if (titleNorm.indexOf(w) >= 0) score += 10; });
        if (score > 0) results.push({ video: video, categoryName: catName, categoryIndex: ci, score: score });
      });
    });
    results.sort(function (a, b) { return b.score - a.score; });
    return results;
  }

  function showSearchResults(results, term, offset) {
    var page = results.slice(offset, offset + 5);
    if (!page.length) return;
    var message = document.createElement("div");
    message.className = "dj-message";
    var p = document.createElement("p");
    p.textContent = offset === 0
      ? "Encontrei " + results.length + " resultado(s) para \"" + term + "\":"
      : "Mais resultados para \"" + term + "\":";
    message.appendChild(p);
    var actions = document.createElement("div");
    actions.className = "dj-quick-actions";
    page.forEach(function (r) {
      var btn = document.createElement("button");
      btn.type = "button";
      btn.textContent = (r.video.title || "Vídeo sem título") + " — " + r.categoryName;
      btn.dataset.action = "assistir";
      btn.dataset.videoId = getVideoId(r.video);
      btn.dataset.videoTitle = r.video.title || "";
      actions.appendChild(btn);
    });
    if (results.length > offset + 5) {
      var more = document.createElement("button");
      more.type = "button"; more.textContent = "Ver mais resultados";
      more.dataset.action = "ver-mais";
      actions.appendChild(more);
    }
    message.appendChild(actions);
    el.messages.appendChild(message);
    scrollBot();
  }

  /* ---------- ações dinâmicas ---------- */

  function openPlayer(videoId, title) {
    if (!videoId || !el.playerFrame || !el.playerTitle) return;
    el.playerTitle.textContent = title || "Assistindo agora";
    el.playerFrame.src = "https://www.youtube-nocookie.com/embed/" + encodeURIComponent(videoId) + "?autoplay=1&rel=0";
    if (playerModal) playerModal.show();
  }

  function renderModalVideos(entries) {
    if (!el.categoryVideos) return;
    el.categoryVideos.innerHTML = entries.map(function (entry) {
      var video = entry.video;
      return '<article class="all-video-item" data-video-id="' + escapeHTML(getVideoId(video)) +
        '" data-video-title="' + escapeHTML(video.title || "Vídeo sem título") + '" tabindex="0" role="button">' +
        '<img src="' + escapeHTML(getThumbnail(video)) + '" alt="' + escapeHTML(video.title || "Vídeo") + '" loading="lazy">' +
        '<span>' + escapeHTML(video.title || "Vídeo sem título") + "</span>" +
        "<small>" + escapeHTML(entry.categoryName) + "</small></article>";
    }).join("");
    el.categoryVideos.querySelectorAll("[data-video-id]").forEach(function (card) {
      card.addEventListener("click", function () { openPlayer(card.dataset.videoId, card.dataset.videoTitle); });
    });
  }

  function openCategoryModal(index) {
    var category = catalog.categorias[index];
    if (!category || !el.categoryTitle) return;
    var videos = getCategoryVideos(category);
    var name = getCategoryName(category);
    ctx.lastCategoryIndex = index;
    ctx.lastCategoryName = name;
    el.categoryTitle.textContent = name;
    if (el.categoryCount) el.categoryCount.textContent = videos.length + " conteúdo(s) disponíveis";
    renderModalVideos(videos.map(function (v) { return { video: v, categoryName: name }; }));
    if (categoryModal) categoryModal.show();
    scrollToSection("#catalogo");
  }

  function openAllCatalog() {
    var entries = getAllVideos();
    if (el.categoryTitle) el.categoryTitle.textContent = "Catálogo completo";
    if (el.categoryCount) el.categoryCount.textContent = entries.length + " vídeo(s) em " + catalog.categorias.length + " categoria(s)";
    renderModalVideos(entries);
    if (categoryModal) categoryModal.show();
    scrollToSection("#catalogo");
  }

  function scrollToSection(selector) {
    var target = document.querySelector(selector);
    if (target) target.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function showCategories() {
    if (!catalogLoaded || !catalog.categorias.length) {
      addBotMessage("O catálogo ainda está carregando. Tenta de novo em instantes, por favor.");
      return;
    }
    var intent = intentById("categorias");
    var text = fillTemplate(intent ? intent.resposta : "Temos {total_categorias} categorias:", {
      total_categorias: catalog.categorias.length, total_videos: totalVideos()
    });
    addBotMessage(text);
    var message = document.createElement("div");
    message.className = "dj-message";
    var actions = document.createElement("div");
    actions.className = "dj-quick-actions";
    catalog.categorias.forEach(function (category, index) {
      var btn = document.createElement("button");
      btn.type = "button";
      btn.textContent = getCategoryName(category) + " (" + getCategoryVideos(category).length + ")";
      btn.dataset.action = "abrir-categoria";
      btn.dataset.categoryIndex = index;
      actions.appendChild(btn);
    });
    var rnd = document.createElement("button");
    rnd.type = "button"; rnd.textContent = "Me surpreenda"; rnd.dataset.action = "enviar"; rnd.dataset.texto = "me surpreenda";
    actions.appendChild(rnd);
    message.appendChild(actions);
    el.messages.appendChild(message);
    scrollBot();
  }

  function doRandom() {
    var pool = getAllVideos();
    var scope = "";
    if (ctx.lastCategoryIndex != null && catalog.categorias[ctx.lastCategoryIndex]) {
      var catVideos = getCategoryVideos(catalog.categorias[ctx.lastCategoryIndex]);
      if (catVideos.length) {
        pool = catVideos.map(function (v) { return { video: v, categoryName: ctx.lastCategoryName, categoryIndex: ctx.lastCategoryIndex }; });
        scope = " na categoria " + ctx.lastCategoryName;
      }
    } else if (ctx.lastSearchResults.length) {
      pool = ctx.lastSearchResults;
      scope = " sobre \"" + ctx.lastSearchTerm + "\"";
    }
    if (!pool.length) { addBotMessage("O catálogo ainda está carregando. Tenta de novo em instantes."); return; }
    var pick = pool[Math.floor(Math.random() * pool.length)];
    var tries = 0;
    while (pool.length > 1 && getVideoId(pick.video) === ctx.lastRandomId && tries < 10) {
      pick = pool[Math.floor(Math.random() * pool.length)]; tries++;
    }
    ctx.lastRandomId = getVideoId(pick.video);
    var intent = intentById("video_aleatorio");
    addBotMessage(fillTemplate(intent ? intent.resposta : "Caiu este: \"{video_titulo}\" ({categoria}).", {
      video_titulo: pick.video.title || "Vídeo sem título", categoria: pick.categoryName
    }) + (scope ? "\n\nSorteado" + scope + "." : ""));
    addQuickButtons([
      { rotulo: "▶ Assistir agora", videoId: getVideoId(pick.video), videoTitle: pick.video.title || "" },
      { rotulo: "Outro, por favor", texto: "outro" },
      { rotulo: "Ver categorias", texto: "quais categorias tem?" }
    ]);
  }

  function doSearch(rawText, norm) {
    if (!catalogLoaded) { addBotMessage("O catálogo ainda está carregando. Tenta de novo em instantes."); return; }
    var term = extractSearchTerm(norm, rawText);
    var results = searchCatalog(term);
    ctx.lastSearchTerm = term;
    ctx.lastSearchResults = results;
    ctx.lastSearchOffset = 0;
    if (!results.length) {
      var intent = intentById("fallback");
      var closest = closestIntents(norm, 3);
      var sugestoes = closest.length
        ? closest.map(function (i) { return "“" + ((i.exemplos && i.exemplos[0]) || i.id) + "”"; }).join(", ")
        : (brain.sugestoes_rapidas || []).slice(0, 3).join(", ");
      addBotMessage("Não achei nenhum vídeo com \"" + term + "\" no catálogo. Tenta outra palavra, como misterios, cinema ou espaco.\n\n" +
        fillTemplate(intent ? intent.resposta : "", { sugestoes: sugestoes }));
      addQuickButtons([{ rotulo: "Ver categorias", texto: "quais categorias tem?" }, { rotulo: "Me surpreenda", texto: "me surpreenda" }]);
      return;
    }
    var searchIntent = intentById("buscar_video");
    addBotMessage(fillTemplate(searchIntent ? searchIntent.resposta : "Achei {total_resultados} resultado(s) para \"{termo}\":", {
      termo: term, total_resultados: results.length
    }));
    ctx.lastSearchOffset = 5;
    showSearchResults(results, term, 0);
    if (results.length === 1) ctx.lastCategoryIndex = results[0].categoryIndex;
  }

  /* ---------- roteador principal ---------- */

  function answerBot(rawText) {
    var norm = normalizeText(rawText);
    if (!norm) return;
    if (!brain) { addBotMessage("O DJ Bot ainda está carregando. Tenta de novo em instantes."); return; }

    // Contexto: "outro" / "mais" continua a última busca ou sorteio.
    if (/^(outro|outra|mais um|mais uma|proximo|outro video|mais videos|ver mais)$/.test(norm)) {
      if (ctx.lastSearchResults.length && ctx.lastSearchOffset < ctx.lastSearchResults.length) {
        var off = ctx.lastSearchOffset;
        ctx.lastSearchOffset += 5;
        showSearchResults(ctx.lastSearchResults, ctx.lastSearchTerm, off);
        return;
      }
      if (ctx.lastSearchResults.length || ctx.lastRandomId) { doRandom(); return; }
    }

    var picked = pickIntent(norm);
    var intent = picked.intent;
    var acao = intent ? intent.acao : "fallback";
    var map = {
      portal: brain.config.portal_url || "https://portaldigoejackie.github.io/",
      youtube: brain.config.youtube_url || "https://www.youtube.com/",
      total_categorias: catalog.categorias.length,
      total_videos: totalVideos(),
      termo: extractSearchTerm(norm, rawText)
    };

    if (acao === "listar_categorias") { showCategories(); return; }
    if (acao === "buscar_dinamico") { doSearch(rawText, norm); return; }
    if (acao === "sortear_video") { doRandom(); return; }
    if (acao === "abrir_catalogo_todos") {
      addBotMessage(fillTemplate(intent.resposta, map));
      openAllCatalog();
      addQuickButtons(intent.botoes || []);
      return;
    }
    if (acao === "rolar_para_sobre") {
      addBotMessage(fillTemplate(intent.resposta, map));
      scrollToSection("#sobre");
      addQuickButtons(intent.botoes || []);
      return;
    }
    if (acao === "navegar_secao") {
      var dest = "#catalogo", label = "o catálogo";
      if (norm.indexOf("inicio") >= 0) { dest = "#inicio"; label = "o início"; }
      else if (norm.indexOf("explorar") >= 0) { dest = "#explorar"; label = "a seção Explorar"; }
      else if (norm.indexOf("sobre") >= 0) { dest = "#sobre"; label = "a seção Sobre o Play"; }
      else if (norm.indexOf("catalogo") >= 0) { dest = "#catalogo"; label = "o catálogo"; }
      addBotMessage(fillTemplate(intent.resposta, { destino: "Te levei para " + label + "." }));
      scrollToSection(dest);
      addQuickButtons(intent.botoes || []);
      return;
    }
    if (acao === "fallback") {
      var closest = closestIntents(norm, 3);
      var sugestoes = closest.length
        ? closest.map(function (i) { return "“" + ((i.exemplos && i.exemplos[0]) || i.id) + "”"; }).join(", ")
        : (brain.sugestoes_rapidas || []).slice(0, 3).join(", ");
      addBotMessage(fillTemplate(intent.resposta, { sugestoes: sugestoes }));
      addQuickButtons(intent.botoes || []);
      return;
    }
    // Intenções de texto simples (saudação, ajuda, portal, YouTube, contato, etc.)
    addBotMessage(fillTemplate(intent.resposta, map));
    addQuickButtons(intent.botoes || []);
  }

  function handleAction(action, button) {
    var texto = button.dataset.texto;
    if (action === "enviar" && texto) { addBotMessage(texto, "user"); respond(texto); return; }
    if (action === "abrir-categoria") { openCategoryModal(Number(button.dataset.categoryIndex)); return; }
    if (action === "assistir") {
      addBotMessage("▶ Abrindo \"" + (button.dataset.videoTitle || "o vídeo") + "\" agora!");
      openPlayer(button.dataset.videoId, button.dataset.videoTitle);
      return;
    }
    if (action === "ver-mais") {
      if (ctx.lastSearchResults.length && ctx.lastSearchOffset < ctx.lastSearchResults.length) {
        var off = ctx.lastSearchOffset;
        ctx.lastSearchOffset += 5;
        showSearchResults(ctx.lastSearchResults, ctx.lastSearchTerm, off);
      }
      return;
    }
    if (action === "categorias") { showCategories(); return; }
    if (action === "aleatorio") { doRandom(); return; }
    if (action === "catalogo") { openAllCatalog(); return; }
    if (action === "ajuda") { respond("ajuda"); return; }
  }

  function respond(rawText) {
    var typing = showTyping();
    setTimeout(function () {
      typing.remove();
      answerBot(rawText);
    }, 450);
  }

  /* ---------- abrir / fechar ---------- */

  function openBot() {
    el.window.classList.add("open");
    el.window.setAttribute("aria-hidden", "false");
    if (el.launcher) el.launcher.setAttribute("aria-expanded", "true");
    setTimeout(function () { el.input.focus(); }, 180);
  }

  function closeBot() {
    el.window.classList.remove("open");
    el.window.setAttribute("aria-hidden", "true");
    if (el.launcher) el.launcher.setAttribute("aria-expanded", "false");
  }

  if (el.launcher) el.launcher.addEventListener("click", function () {
    el.window.classList.contains("open") ? closeBot() : openBot();
  });
  if (el.close) el.close.addEventListener("click", closeBot);

  var footerBotLink = document.getElementById("footerBotLink");
  if (footerBotLink) footerBotLink.addEventListener("click", function (e) { e.preventDefault(); openBot(); });

  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && el.window.classList.contains("open")) closeBot();
  });

  el.form.addEventListener("submit", function (e) {
    e.preventDefault();
    var message = el.input.value.trim();
    if (!message) return;
    addBotMessage(message, "user");
    el.input.value = "";
    respond(message);
  });

  el.messages.addEventListener("click", function (e) {
    var button = e.target.closest("[data-action]");
    if (!button) return;
    handleAction(button.dataset.action, button);
  });

  if (el.playerModal) el.playerModal.addEventListener("hidden.bs.modal", function () {
    if (el.playerFrame) el.playerFrame.src = "about:blank";
  });

  /* ---------- carregamento ---------- */

  function loadBrain() {
    return fetch(BOT_JSON_URL, { cache: "no-store" })
      .then(function (r) { if (!r.ok) throw new Error("djbot.json não encontrado"); return r.json(); })
      .then(function (data) { brain = data; })
      .catch(function () {
        if (DJBOT_EMBEDDED) brain = DJBOT_EMBEDDED;
        else console.warn("DJ Bot: não foi possível carregar dados/djbot.json nem a cópia embutida.");
      });
  }

  function loadCatalog() {
    return fetch(CATALOG_URL, { cache: "no-store" })
      .then(function (r) { if (!r.ok) throw new Error("catálogo indisponível"); return r.json(); })
      .then(function (data) {
        if (data && Array.isArray(data.categorias)) {
          catalog.categorias = data.categorias.filter(function (c) { return getCategoryVideos(c).length > 0; });
          catalogLoaded = true;
        }
      })
      .catch(function (err) { console.warn("DJ Bot: catálogo indisponível.", err); });
  }

  loadBrain();
  loadCatalog();

  window.DJBot = {
    versao: function () { return brain && brain.config ? brain.config.versao : "desconhecido"; },
    abrir: openBot, fechar: closeBot,
    buscar: function (termo) { doSearch(termo, normalizeText(termo)); }
  };
})();
