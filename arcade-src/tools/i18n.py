"""Interface strings for the extra JoltJoy languages (Spanish, Brazilian Portuguese).
English is the main language and keeps the strings that are written inline in build_site.py / blog.py.
Page text (titles, intros, FAQ) for each language lives in seo_<code>.py; blog translations in blog/posts/<code>/.
"""

# code -> settings. "hreflang" is the value used in <link rel="alternate" hreflang> and <html lang>.
LANGS = {
    "es": dict(hreflang="es", label="ES", name="Español", og_locale="es_ES", thousands="."),
    "pt": dict(hreflang="pt-BR", label="PT", name="Português", og_locale="pt_BR", thousands="."),
}
ORDER = ["en", "es", "pt"]          # order in the header switcher
EN = dict(hreflang="en", label="EN", name="English")

MONTHS = {
    "es": ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"],
    "pt": ["janeiro", "fevereiro", "março", "abril", "maio", "junho", "julho", "agosto", "setembro", "outubro", "novembro", "dezembro"],
}

# English values are used by the translate button on every page (kept short).
TR_EN = dict(tr_aria="Translate this page", tr_title="Translate this page",
             tr_note="Automatic translation by Google. Games stay in their own language.",
             tr_orig="Show original (English)", tr_open="Open translated page", tr_wait="Translating…",
             lang_aria="Language")

T = {
    "es": dict(
        search_ph="Buscar entre %%N%% juegos…", search_aria="Buscar juegos", search_btn="Buscar",
        home_aria="Inicio de JoltJoy", theme="Modo oscuro / claro", cats_aria="Categorías",
        blog="Blog", ad="Publicidad",
        foot_about="Acerca de", foot_contact="Contacto", foot_privacy="Privacidad", foot_terms="Términos",
        foot_dmca="DMCA / Retirar contenido", foot_tags="Etiquetas",
        report="Reportar un problema", report_game="¿El juego no funciona? Repórtalo",
        report_subj="Problema en JoltJoy: {t}",
        report_body="Hola, equipo de JoltJoy:\n\nQué pasó:\n\n\nAdjunta una captura de pantalla del problema.\nMóvil u ordenador (modelo):\nNavegador (Chrome, Safari...):\n\nPágina: {u}\n",
        foot_note="Los juegos los crean sus desarrolladores y los distribuyen terceros (GameMonetize, GameDistribution). "
                  "Los nombres y las imágenes de los juegos pertenecen a sus dueños. Las páginas de juego, la ayuda y los textos legales están en inglés.",
        continue_playing="Seguir jugando", trending="Populares ahora", new_week="Nuevos esta semana", new_games="Juegos nuevos",
        see_all="Ver todos", categories="Categorías", n_games="{n} juegos", popular="Búsquedas populares",
        more_popular="Más búsquedas populares", home="Inicio", faq="Preguntas frecuentes", about_these="Sobre estos juegos",
        on_site="{label} en JoltJoy", more_explore="Más para explorar:", guides="Guías en el blog", free_nodl="Gratis y sin descargar.",
        on_this_page="En esta página", more_blog="Más del blog", by_team="Por el equipo de JoltJoy", min_read="{m} min de lectura",
        all_posts="Todas las entradas del blog", all_games="Todos los juegos", play_free="Jugar gratis", phone_pc="Móvil + PC",
        best_pc="Para PC", from_blog="Del blog", all_posts_short="Todas las entradas", no_posts="Pronto habrá guías nuevas. Mientras tanto, <a href=\"../\">elige un juego</a>.",
        guide="Guía",
        tr_aria="Traducir esta página", tr_title="Traducir esta página",
        tr_note="Traducción automática de Google. Los juegos siguen en su idioma original.",
        tr_orig="Ver original (español)", tr_open="Abrir la página traducida", tr_wait="Traduciendo…", lang_aria="Idioma",
    ),
    "pt": dict(
        search_ph="Buscar entre %%N%% jogos…", search_aria="Buscar jogos", search_btn="Buscar",
        home_aria="Página inicial do JoltJoy", theme="Modo escuro / claro", cats_aria="Categorias",
        blog="Blog", ad="Publicidade",
        foot_about="Sobre", foot_contact="Contato", foot_privacy="Privacidade", foot_terms="Termos",
        foot_dmca="DMCA / Remoção de conteúdo", foot_tags="Tags",
        report="Relatar um problema", report_game="O jogo não funciona? Avise a gente",
        report_subj="Problema no JoltJoy: {t}",
        report_body="Olá, equipe JoltJoy!\n\nO que aconteceu:\n\n\nAnexe uma captura de tela do problema.\nCelular ou computador (modelo):\nNavegador (Chrome, Safari...):\n\nPágina: {u}\n",
        foot_note="Os jogos são feitos pelos seus desenvolvedores e distribuídos por terceiros (GameMonetize, GameDistribution). "
                  "Os nomes e as imagens dos jogos pertencem aos seus donos. As páginas dos jogos, a ajuda e os textos legais estão em inglês.",
        continue_playing="Continuar jogando", trending="Em alta agora", new_week="Novos nesta semana", new_games="Jogos novos",
        see_all="Ver todos", categories="Categorias", n_games="{n} jogos", popular="Buscas populares",
        more_popular="Mais buscas populares", home="Início", faq="Perguntas frequentes", about_these="Sobre estes jogos",
        on_site="{label} no JoltJoy", more_explore="Mais para explorar:", guides="Guias no blog", free_nodl="Grátis e sem baixar.",
        on_this_page="Nesta página", more_blog="Mais do blog", by_team="Pela equipe JoltJoy", min_read="{m} min de leitura",
        all_posts="Todos os posts do blog", all_games="Todos os jogos", play_free="Jogar grátis", phone_pc="Celular + PC",
        best_pc="Para PC", from_blog="Do blog", all_posts_short="Todos os posts", no_posts="Novos guias em breve. Enquanto isso, <a href=\"../\">escolha um jogo</a>.",
        guide="Guia",
        tr_aria="Traduzir esta página", tr_title="Traduzir esta página",
        tr_note="Tradução automática do Google. Os jogos continuam no idioma original.",
        tr_orig="Ver original (português)", tr_open="Abrir a página traduzida", tr_wait="Traduzindo…", lang_aria="Idioma",
    ),
}


def nice_date(dt, code):
    if code in MONTHS:
        return f"{dt.day} de {MONTHS[code][dt.month - 1]} de {dt.year}"
    return dt.strftime("%B %-d, %Y")


def lang_info(code):
    return EN if code == "en" else LANGS[code]


# ---- page content per language (seo_es.py, seo_pt.py). A language whose content file is missing or broken is
# skipped with a warning, so the English site always builds.
REQUIRED = ["HOME_TITLE", "HOME_DESC", "HOME_H1", "HOME_HERO", "HOME_INTRO_H2", "HOME_INTRO", "HOME_FAQ",
            "CAT_NAME", "CAT_SLUG", "CAT_BLURB", "CAT_SEO", "LANDING", "BLOG_INDEX"]
CONTENT = {}
WARNINGS = []


def load(codes):
    """codes: iterable of language codes to enable (e.g. ['es', 'pt']). Fills CONTENT."""
    import importlib
    CONTENT.clear()
    for c in codes:
        c = c.strip()
        if not c: continue
        if c not in LANGS: WARNINGS.append(f"unknown language {c}"); continue
        try:
            m = importlib.import_module(f"seo_{c}")
            miss = [k for k in REQUIRED if not hasattr(m, k)]
            if miss: raise ValueError(f"missing {miss}")
            CONTENT[c] = m
        except Exception as e:  # never break the English build
            WARNINGS.append(f"language {c} skipped: {e}")
    return CONTENT
