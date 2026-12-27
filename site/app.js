/* Meller Bot web app: reads data.json (written by paper.py after every run), live prices from Binance's public API. */
"use strict";

const I18N = {
  ru: {
    tab_signals: "Сигналы", back: "Назад",
    lq_mag_go_up: "Цена скорее потянется вверх, к {p} ({pc}): там ближе всего крупное скопление шортов.",
    lq_mag_go_dn: "Цена скорее потянется вниз, к {p} ({pc}): там ближе всего крупное скопление лонгов.",
    lq_mag_eq: "Равновесие: скопления сверху ({a}) и снизу ({b}) тянут одинаково, явного магнита нет.",
    lq_mag_none: "Крупных скоплений рядом нет.",
    lqp_title: "Пульс фьючерсов (Binance)", lqp_fund: "Фандинг", lqp_fund_sub: "за 8 ч, плюс = лонги платят",
    lqp_oi: "Открытый интерес", lqp_24h: "за 24 ч", lqp_ls: "Лонг / шорт", lqp_ls_sub: "доля всех аккаунтов",
    lqp_top: "Крупные трейдеры", lqp_long: "в лонге", lqp_top_sub: "топ-аккаунты по позиции", lqp_taker: "Покупки / продажи",
    lqp_buy: "за час больше покупали по рынку", lqp_sell: "за час больше продавали по рынку",
    lqp_crowd_long: "Толпа в лонгах: {n}% аккаунтов. Когда все в одну сторону, ликвидации этой стороны случаются чаще.",
    lqp_crowd_short: "Толпа в шортах: {n}% аккаунтов. Когда все в одну сторону, ликвидации этой стороны случаются чаще.",
    lqp_crowd_mid: "Толпа поделилась примерно поровну, явного перекоса нет.",
    lqa_title: "Проверка магнита: сбывается ли?", lqa_hits: "прогнозов сбылись за 24 ч: {h} из {n}",
    lqa_base: "Для сравнения: скопление с другой стороны цена задела в {p} случаев.",
    lqa_coin: "{c}: {p} ({h} из {n}).", lqa_open: "Ждут проверки: {n}. Каждый час бот записывает новый прогноз по 6 монетам.",
    lqa_wait: "Проверка началась 21.12: бот каждый час записывает прогноз по 6 монетам и через 24 ч смотрит, дошла ли цена. Ждут проверки: {n}. Первые итоги появятся через сутки.",
    dc_title: "Прогноз дня · BTC", dc_up: "Цена скорее потянется вверх, к {p} (+{pc}%)", dc_dn: "Цена скорее потянется вниз, к {p} ({pc}%)",
    dc_eq: "Сегодня равновесие: явного магнита нет", dc_from: "утром цена была {p}", dc_open: "итог в 20:00", dc_hit: "сбылось",
    dc_miss: "не сбылось", dc_none: "без прогноза", dc_score: "сбылось {h} из {n}", dc_more: "Карта ликвидаций →",
    dc_first: "Первый прогноз появится завтра в 08:00, итог вечером в 20:00.",
    lv_title: "Ликвидации вживую · Binance", lv_since: "за {m} мин", lv_longs: "Выбило лонгов", lv_shorts: "Выбило шортов",
    lv_long: "лонг выбит", lv_short: "шорт выбит", lv_wbuy: "кит купил", lv_wsell: "кит продал",
    lv_wait: "Ждём первые ликвидации… обычно они идут каждые несколько секунд.",
    lv_note: "Считается с момента, как ты открыл вкладку. Binance присылает крупнейшую ликвидацию по монете раз в секунду, поэтому реальные суммы ещё больше. 🐋 — сделки от $1M по BTC и ETH.",
    gm_title: "Игра: обыграй бота", gm_q: "Где будет BTC сегодня в 20:00: выше или ниже, чем сейчас?", gm_up: "Выше", gm_dn: "Ниже",
    gm_late: "На сегодня приём ставок закрыт в 20:00. Приходи завтра утром.", gm_wait: "Твой ответ: {d} от {p}. Итог в 20:00.",
    gm_win: "Угадал! Было {p}, в 20:00 стало {c}.", gm_lose: "Не угадал. Было {p}, в 20:00 стало {c}.",
    gm_you: "Ты", gm_bot: "Бот", gm_streak: "серия", gm_note: "Без денег, только счёт. Результаты хранятся на твоём телефоне.",
    rk_title: "Градусник риска · BTC", rk_calm: "Спокойно", rk_warm: "Нагревается", rk_hot: "Перегрет", rk_crowd: "Толпа",
    rk_side_long: "Под ударом лонги: толпа в лонгах, резкий спуск может выбить их каскадом.", rk_side_short: "Под ударом шорты: толпа в шортах, резкий рост может выбить их каскадом.", rk_side_none: "Перекоса толпы нет.",
    rk_note: "Считается из фандинга, перекоса толпы и роста открытого интереса. Индикатор, не сигнал.",
    tw_title: "Двойник рынка · BTC", tw_load: "Ищу похожие моменты в истории…", tw_res: "В {u} из 10 похожих случаев BTC через 24 ч был выше · медиана {m}",
    tw_range: "Разброс: от {lo} до {hi}. Поиск по {days} дням часовых свечей.", tw_note: "Берём форму последних 48 часов и ищем 10 самых похожих моментов в прошлом. Это история, не прогноз.",
    tw_now: "последние 48 ч", tw_next: "что было дальше (24 ч)", cd_btn: "Карточка для X", cd_wait: "Собираю картинку…",
    lqa_bt: "Проверка за 12 мес. (6 монет, {n} случаев): даже лучший из 24 вариантов магнита отличается от случайности на {e} п.п. · {r}", lqa_bt_pass: "прошёл", lqa_bt_fail: "не прошёл, пока это просто карта",
    lqa_bt_wait: "Проверка на истории за 12 месяцев идёт.", dc_exp: "Эксперимент: магнит на истории пока не лучше случайности.",
    td_title: "Сегодня · BTC", td_side_long: "под ударом лонги", td_side_short: "под ударом шорты", td_twin: "Двойник: {u}/10 вверх, медиана {m}",
    td_eq: "Прогноз дня: равновесие", td_up: "Прогноз дня: вверх к {p}", td_dn: "Прогноз дня: вниз к {p}", td_exp: "эксперимент",
    gy_link: "🪦 Кладбище стратегий: что мы проверили и выбросили",
    mv_prices: "Цены", mv_scr: "Скринер", sc_title: "Скринер фьючерсов", sc_sub: "{n} монет · Binance", sc_hot: "Необычное сейчас",
    sc_load: "Собираю данные по монетам…", sc_calm: "Сейчас спокойно: ничего необычного.", sc_err: "Не удалось получить данные Binance Futures. Попробуйте позже.",
    sc_one: "одна аномалия", sc_t_vol: "💥 Всплеск объёма", sc_t_fl: "🔥 Лонги переплачивают", sc_t_fs: "🧊 Шорты переплачивают", sc_t_oiu: "📈 OI растёт",
    sc_t_oid: "📉 OI падает", sc_t_oi1: "⚡ OI за час", sc_t_cl: "🐑 Толпа в лонгах", sc_t_cs: "🐻 Толпа в шортах",
    sc_f_all: "Все", sc_f_hot: "🔥 Необычные", sc_f_vol: "💥 Объём", sc_f_oi: "📈 OI", sc_f_fund: "💸 Фандинг", sc_f_crowd: "🐑 Толпа",
    sc_c_coin: "Монета", sc_c_fund: "Фандинг", sc_c_oi: "OI 24ч", sc_c_vol: "Объём", sc_c_crowd: "Лонги",
    sc_note: "Фандинг за 8 ч. OI — открытый интерес. Объём — последний час к среднему за сутки. Лонги — доля счетов в лонге. Данные, не сигнал.",
    dn_title: "Поддержать проект", dn_text: "Бот бесплатный и без рекламы. Если он тебе помог, можно поддержать автора. Это не оплата сигналов: все функции и так открыты всем.",
    dn_net: "сеть TRC20 (Tron)", dn_copy: "Скопировать адрес", dn_copied: "Скопировано", dn_manual: "Выдели адрес и скопируй вручную",
    dn_warn: "Отправляй только USDT и только по сети TRC20. Другая монета или сеть — перевод потеряется.", dn_foot: "☕ поддержать",
    cy_title: "Живая проверка керри", cy_row: "Керри: {r} за {w} нед.", cy_left: "решение через {n} дн.",
    cy_sub: "Бумажный счёт с {s}, после комиссий и фандинга. Неделя {w} из 6.",
    cy_rule: "Правило прохода записано до старта: через 6 недель счёт в плюсе и ни одна неделя не хуже −5%. Решение 11.01.2027.",
    cy_what: "Единственная стратегия, прошедшая проверку на истории: каждую неделю лонг монет с низким фандингом и шорт с высоким, поэтому рынок почти не влияет. Без денег.",
    tab_liq: "Ликвидации", lq_title: "Карта ликвидаций", lq_load: "Загружаю свечи…", lq_nodata: "Нет данных по этой монете.",
    lq_above: "Больше всего ликвидаций шортов выше:", lq_below: "Больше всего ликвидаций лонгов ниже:", lq_mag_up: "шорты ↑", lq_mag_dn: "лонги ↓",
    lq_note: "Оценка: объём каждой свечи за период как будто открыт с плечом x10-x100, уровни, которые цена уже прошла, убраны. Чем длиннее полоса, тем больше позиций закроется там принудительно. Цена часто тянется к таким скоплениям. Это расчёт, а не данные биржи, и не сигнал на вход.",
    lqw_12h: "12ч", lqw_24h: "24ч", lqw_48h: "48ч", lqw_3d: "3д", lqw_1w: "1нед", lqw_2w: "2нед",
    cv_title: "Кривая результата, R", cv_all: "все", cv_dd: "макс. просадка", cv_1m: "на $1M оборота",
    test_mode: "Наблюдение, не рекомендация: ни один тип сигнала пока не прошёл 12-месячный бэктест, тренировочные пуши только по волнам и сетапу друга",
    obs_tag: "наблюдение, не рекомендация", sg_type_since: "{type} · с {d}",
    mf_bear: "Рынок медвежий: лонги = против рынка", mf_bull: "Рынок бычий: шорты = против рынка",
    mf_side: "Боковик: оба направления по рынку", mf_none: "Нет данных о рынке",
    against: "⚠️ против рынка", sg_with: "По рынку", sg_against: "Против рынка",
    wave_badge: "🌊 Волна 3", sg_breakout: "Пробой", sg_wave: "Волна 3", target: "Цель", ss_tp: "цель взята", su_tp: "цель",
    sg_since: "С {d}", sg_7d: "За 7 дней", sg_n: "Сигналов", sg_closed: "Закрыто", sg_win: "Прибыльных", sg_avg: "Средний R",
    sg_tot: "Итого R", sg_slip: "С проскальзыванием 0,05% на вход и выход", sg_few: "Мало данных, статистика копится.", f_all: "Все", f_open: "В работе", f_closed: "Закрытые",
    ss_open: "в работе", ss_tp1: "TP1 взят, стоп в безубыток", ss_tp1_be: "TP1 взят, закрыт в безубытке", ss_tp2: "TP2 взят",
    ss_stop: "стоп", ss_expired: "закрыт по времени", ss_time: "закрыт по времени", sg_size: "Размер {n} USDT · маржа 5x {m} USDT (риск ${r}, тренировка)",
    sg_now: "Сейчас", sg_exit: "Выход", sg_empty: "Сейчас открытых сигналов нет. Сканер проверяет рынок каждый час в :35.",
    sg_latest: "Последние закрытые", sg_nomatch: "Нет сигналов по этому фильтру.", sg_more: "Показать ещё",
    slow_title: "Медленный бот (1D)", slow_sleep: "Спит: рынок медвежий, бот покупает только пробои вверх.",
    nobot_k: "Медленный бот", nobot: "Эту монету медленный бот (1D) не торгует. Здесь интрадей-сигналы, график и волны.",
    tab_waves: "Волны", w_title: "Волны Эллиотта", w_search: "Монета: BTC, ETH, SOL…", w_btn: "🌊 Волны {coin}",
    w_nomatch: "Нет такой монеты среди пар HashHedge", w_imp_lg: "Импульс 1-5", w_zone_lg: "Зона возможного отскока 50–61.8%",
    w_cancel_lg: "Отмена сценария", w_cancel: "отмена сценария", w_loading: "Загружаю свечи…",
    w_nodata: "Нет свечей Binance по этой монете на этом таймфрейме.", w_few: "Мало свингов для разметки.",
    w_up: "вверх", w_down: "вниз", w_below: "ниже", w_above: "выше",
    w_done: "5 волн {d} завершены, идёт коррекция, цена у {lvl}%.", w_ret: "5 волн {d} завершены, идёт коррекция, откат {n}%.",
    w_beyond: "5 волн {d} завершены, но цена ушла дальше конца волны 5: импульс может продолжаться.",
    w_broken: "5 волн {d} были, но цена ушла за начало волны 1: сценарий отменён.",
    w_zone_txt: "Зона отскока 50–61.8%: {a}–{b}. Отмена {side} {z}.",
    w_noimp: "Чёткого 5-волнового импульса нет, последние 3 свинга отмечены как A-B-C.",
    w_note: "Автоматическая разметка по правилам Эллиотта, не сигнал на вход. Наш тест: вход по волнам без устойчивого плюса.",
    tab_market: "Рынок", tab_signal: "Сигнал", tab_positions: "Позиции", tab_overview: "Обзор", tab_news: "Новости",
    news_all: "Все", news_mine: "Мои монеты", news_none: "Новостей пока нет.", news_coin: "Новости {coin}",
    news_coin_none: "Новостей за 7 дней нет", news_meta: "{n} заголовков за 7 дней · CoinDesk, Cointelegraph, Decrypt, Binance",
    delisting: "⚠ делистинг", ago_m: "{n} мин назад", ago_h: "{n} ч назад", ago_d: "{n} д назад", ago_now: "только что",
    liq_title: "Уровни ликвидации", liq_long: "лонги", liq_short: "шорты", liq_lev: "Плечо", liq_px: "Цена ликвидации", liq_dist: "До цены",
    liq_hint: "Расчёт от текущей цены: где закроет позицию, открытую сейчас с этим плечом (1 / плечо, без поддерживающей маржи и комиссий). Это не реальные ликвидации на бирже.",
    liq_stop: "стоп сигнала", macro_title: "Макро-события недели", macro_high: "важное", macro_med: "среднее", macro_done: "уже вышло",
    macro_fc: "прогноз", macro_prev: "было", macro_none: "На этой неделе важных событий больше нет",
    bubbles_btn: "Пузыри", bubbles_full: "Пузыри на весь экран", close: "Закрыть", theme_dark: "Тёмная тема", theme_light: "Светлая тема", heat_title: "Тепловая карта",
    heat_hint: "Площадь — объём за 24ч, цвет — изменение за {p}. Нажмите на монету.", heat_loading: "загрузка изменений за {p}…",
    fng_title: "Индекс страха и жадности", fng_yday: "Вчера", fng_week: "Неделю назад", fng_30: "За 30 дней",
    fng_ef: "Крайний страх", fng_f: "Страх", fng_n: "Нейтрально", fng_g: "Жадность", fng_eg: "Крайняя жадность",
    bubble_hint: "Размер и цвет — изменение за {p}. <i class=\"ring\"></i> до пробоя ≤ {n}%. Нажмите на монету.",
    bubble_loading: "загрузка изменений за {p}…", bubble_aria: "Пузыри монет: размер — объём, цвет — изменение цены",
    search: "Поиск монеты", near_title: "Ближе к пробою",
    near_explain: "Монеты отсортированы по расстоянию до 20-дневного максимума. Сигнал LONG появляется, когда " +
      "дневная свеча (закрытие в 00:00 UTC) закрывается выше этого уровня. Полная полоса — цена у уровня, " +
      "пустая — 20% и дальше.",
    show_all: "Показать все {n}", show_top: "Показать только топ-10",
    live: "онлайн", polling: "цены раз в минуту", data_at: "данные {t}", to_breakout: "до пробоя", above: "выше уровня",
    bull: "бычий", bear: "медвежий", side: "боковик", nodata: "нет данных",
    chip_wait: "ЖДЁМ ПРОБОЯ", chip_long: "LONG ОТКРЫТ",
    entry: "Вход", stop: "Стоп", now: "Сейчас", take: "Тейк", trailing: "трейлинг",
    lv20: "Уровни 20 свечей (подсказка, не сигнал)", bot_level: "уровень бота (1D)", proj_level: "прогноз уровня",
    lvl_drop: "Уровень опустится: {list}.", lvl_step: "через {n} до {p}", lvl_same: "Уровень не изменится в ближайшие 10 дней.",
    no_signal_k: "Сигнала нет", no_signal: "Монета на {x}% ниже 20-дневного максимума ({lvl}). Бот покупает только пробой вверх.",
    st_far: "далеко", st_near: "близко", st_at: "у уровня", st_above: "выше уровня", drop_soon: "↓ {p} через {n} дн",
    plan: "план, если будет пробой", plan_close: "план на закрытии сегодня",
    f_skip: "Свеча {x} ATR (фильтр {f} ATR): вход будет пропущен", f_ok: "Свеча {x} ATR: фильтр пройден, BUY на дневном закрытии",
    pos_note: "позиция {v} с {date}", level: "пробой",
    wait: "Ждём дневного закрытия выше {lvl}, осталось {d}%.",
    above_now: "Цена выше уровня {lvl}: сигнал будет, если дневная свеча закроется выше (закрытие в 00:00 UTC).",
    above_skip: "Цена выше уровня {lvl}, но сегодняшняя свеча уже {x} ATR: если закроется так, бот пропустит вход.",
    in_pos: "Позиция {v} открыта {date}: сейчас {r}, стоп {stop}.",
    no_pos: "Нет открытых позиций. Бот ждёт пробоя.", since: "с {date}",
    bot_results: "Результаты бота", br_head: "Виртуальный счёт $10 000, риск 0.5% на сделку (стратегия B)",
    br_since: "Старт", br_trades: "Закрыто сделок", br_win: "Прибыльных", br_r: "Итого R", br_bal: "Баланс", br_dd: "Просадка от пика",
    br_none: "Закрытых сделок пока нет. Бот торгует с {d} и ждёт первый пробой.",
    rs_stop: "стоп", rs_be: "стоп в безубытке", rs_trail: "трейлинг", br_now: "сейчас",
    setups_title: "Интрадей-сигналы", setups_explain: "Интрадей-сигнал: закрытие 1H или 4H свечи выше максимума (LONG) или ниже " +
      "минимума (SHORT) предыдущих 20 свечей, объём свечи не меньше 1.5× среднего, свеча меньше 2.5 ATR. Стоп 1.5 ATR, TP1 +1.5R " +
      "(закрыть половину, стоп в безубыток), TP2 +3R. Размер позиции на риск $10 (тренировка), статистика в R. Максимум 24 часа в сделке: если за 24 часа " +
      "не сработал ни тейк, ни стоп, сигнал закрывается по рынку. Новая стратегия, статистика копится: результаты считаются " +
      "по 5-минутным свечам с комиссией 0.06% за круг.",
    setups_none: "Открытых сигналов нет. Сканер проверяет 1H и 4H свечи каждый час.", setups_more: "Показать все {n}", setups_less: "Свернуть",
    setups_line: "Живые с {d}: сигналов {n} · закрыто {c} · прибыльных {w} · средний {a} · итого {t}",
    setups_empty: "Живых сигналов с {d} пока не было.",
    setups_dry: "Проверка до запуска ({a}–{b}, dry run, не входит в живые): сетапов {n} · прибыльных {w} · средний {r} · итого {t}",
    setups_cell: "{n} · {w} · ср. {a}", setups_not: "Новая стратегия, статистика копится.", setup_lbl: "сигнал",
    su_open: "открыт", su_stop: "стоп", su_tp1_be: "TP1 → безубыток", su_tp2: "TP2", su_expired: "закрыт через 24 ч", su_time: "закрыт через 24 ч", su_tp1: "TP1 взят", su_left: "закроется через {n}", su_left_order: "заявка ещё {n}", su_pending: "заявка на линии", ss_pending: "заявка на линии",
    su_time48: "закрыт через 48 ч", ss_tp1_time: "TP1, затем по времени", su_tp1_time: "TP1 → 48 ч",
    friend_badge: "🤝 Сетап друга (наблюдение)", sg_friend: "Сетап друга (только шорты)", friend_note: "Наблюдение 4–6 недель, не рекомендация", su_soon: "закрывается", u_h: "{n} ч", u_m: "{n} мин",
    su_now: "Сейчас {r}", su_until: "до {d}", rvol: "объём ×{x}", side_long: "LONG", side_short: "SHORT",
    i_entered: "Я вошёл", my_trades: "Мои сделки", bot_positions: "Позиции бота", f_entry: "Цена входа", f_stop: "Стоп",
    f_size: "Размер, USDT", f_save: "Сохранить", f_hint: "По умолчанию риск $50 (0.5% от $10,000), как у бота. Комиссии не учитываются.",
    f_hint_sg: "По умолчанию риск ${r} (тренировка). Комиссии не учитываются.",
    f_bad: "Проверьте числа: стоп должен быть ниже входа, размер больше нуля.", my_none: "Открытых сделок нет. Нажмите «Я вошёл» на вкладке Сигнал.",
    closed_btn: "Закрыл", delete_btn: "Удалить", ask_exit: "Цена выхода {coin}:", ask_delete: "Удалить сделку {coin} без записи в историю?",
    to_stop: "до стопа", to_tp1: "до TP1", size: "размер", result: "Результат", my_entry: "мой вход", bot_entry: "вход бота", me: "я", bot: "бот",
    history_t: "История моих сделок", summary: "Сделок: {n} · в плюсе {w}% · {r} · {u}", export_btn: "Экспорт", import_btn: "Импорт",
    imported: "Импортировано сделок: {n}", import_bad: "Файл не похож на экспорт журнала.", opened: "открыта {d}", closed_at: "закрыта {d}",
    risk: "Риск", tp_hit: "TP{n} исполнен", be: "стоп в безубытке", not_in_ch: "вне челленджа",
    challenge: "Челлендж", phase: "фаза", attempt: "попытка", target: "Цель", daily: "Дневной убыток",
    maxloss: "Макс. убыток", days: "Торговые дни", passed: "ОБЕ ФАЗЫ ПРОЙДЕНЫ", balance: "баланс",
    curve: "Кривая эквити", curve_hint: "Кривая появится после нескольких дневных закрытий.",
    history: "История сигналов", no_history: "Пока нет сделок.",
    OPEN: "вход", TP1: "TP1", TP2: "TP2", CLOSE_STOP: "стоп", CLOSE_BE: "безубыток", CLOSE_TRAIL: "трейлинг",
    loading: "загрузка…", load_fail: "Не удалось загрузить data.json",
  },
  en: {
    tab_signals: "Signals", back: "Back",
    lq_mag_go_up: "Price is more likely pulled up to {p} ({pc}): the nearest big cluster of shorts is there.",
    lq_mag_go_dn: "Price is more likely pulled down to {p} ({pc}): the nearest big cluster of longs is there.",
    lq_mag_eq: "Balanced: clusters above ({a}) and below ({b}) pull about equally, no clear magnet.",
    lq_mag_none: "No big clusters nearby.",
    lqp_title: "Futures pulse (Binance)", lqp_fund: "Funding", lqp_fund_sub: "per 8h, plus = longs pay",
    lqp_oi: "Open interest", lqp_24h: "in 24h", lqp_ls: "Long / short", lqp_ls_sub: "share of all accounts",
    lqp_top: "Top traders", lqp_long: "long", lqp_top_sub: "top accounts by position", lqp_taker: "Buys / sells",
    lqp_buy: "more market buying in the last hour", lqp_sell: "more market selling in the last hour",
    lqp_crowd_long: "Crowd is long: {n}% of accounts. When everyone leans one way, that side gets liquidated more often.",
    lqp_crowd_short: "Crowd is short: {n}% of accounts. When everyone leans one way, that side gets liquidated more often.",
    lqp_crowd_mid: "The crowd is split roughly evenly, no clear lean.",
    lqa_title: "Magnet check: does it come true?", lqa_hits: "of calls hit within 24h: {h} of {n}",
    lqa_base: "For comparison: price touched the cluster on the other side in {p} of cases.",
    lqa_coin: "{c}: {p} ({h} of {n}).", lqa_open: "Waiting to be checked: {n}. Every hour the bot logs a new call for 6 coins.",
    lqa_wait: "Tracking started on Dec 21: every hour the bot logs a call for 6 coins and checks 24h later whether price got there. Waiting: {n}. First results in a day.",
    dc_title: "Call of the day · BTC", dc_up: "Price is more likely pulled up to {p} (+{pc}%)", dc_dn: "Price is more likely pulled down to {p} ({pc}%)",
    dc_eq: "Balanced today: no clear magnet", dc_from: "this morning price was {p}", dc_open: "result at 20:00", dc_hit: "came true",
    dc_miss: "did not come true", dc_none: "no call", dc_score: "came true {h} of {n}", dc_more: "Liquidation map →",
    dc_first: "The first call comes tomorrow at 08:00, the result in the evening at 20:00.",
    lv_title: "Live liquidations · Binance", lv_since: "last {m} min", lv_longs: "Longs wiped", lv_shorts: "Shorts wiped",
    lv_long: "long wiped", lv_short: "short wiped", lv_wbuy: "whale bought", lv_wsell: "whale sold",
    lv_wait: "Waiting for the first liquidations… they usually come every few seconds.",
    lv_note: "Counted since you opened this tab. Binance sends the largest liquidation per coin once a second, so real totals are even bigger. 🐋 = trades of $1M+ in BTC and ETH.",
    gm_title: "Game: beat the bot", gm_q: "Where will BTC be today at 20:00 (Warsaw): higher or lower than now?", gm_up: "Higher", gm_dn: "Lower",
    gm_late: "Today's round closed at 20:00. Come back tomorrow morning.", gm_wait: "Your call: {d} from {p}. Result at 20:00.",
    gm_win: "You got it! It was {p}, at 20:00 it's {c}.", gm_lose: "Missed. It was {p}, at 20:00 it's {c}.",
    gm_you: "You", gm_bot: "Bot", gm_streak: "streak", gm_note: "No money, just a score. Results are stored on your phone.",
    rk_title: "Risk meter · BTC", rk_calm: "Calm", rk_warm: "Heating up", rk_hot: "Overheated", rk_crowd: "Crowd",
    rk_side_long: "Longs at risk: the crowd is long, a sharp drop can wipe them out in a cascade.", rk_side_short: "Shorts at risk: the crowd is short, a sharp pump can wipe them out in a cascade.", rk_side_none: "No crowd skew.",
    rk_note: "Built from funding, crowd skew and open interest growth. An indicator, not a signal.",
    tw_title: "Market twin · BTC", tw_load: "Searching history for similar moments…", tw_res: "In {u} of 10 similar cases BTC was higher 24h later · median {m}",
    tw_range: "Range: {lo} to {hi}. Searched {days} days of 1h candles.", tw_note: "Takes the shape of the last 48 hours and finds the 10 closest moments in the past. History, not a forecast.",
    tw_now: "last 48h", tw_next: "what came next (24h)", cd_btn: "Card for X", cd_wait: "Building the picture…",
    lqa_bt: "12-month test (6 coins, {n} cases): even the best of 24 magnet variants differs from chance by {e} pp · {r}", lqa_bt_pass: "passed", lqa_bt_fail: "failed, for now it is just a map",
    lqa_bt_wait: "The 12-month history test is running.", dc_exp: "Experiment: on history the magnet is not better than chance yet.",
    td_title: "Today · BTC", td_side_long: "longs at risk", td_side_short: "shorts at risk", td_twin: "Twin: {u}/10 up, median {m}",
    td_eq: "Call of the day: balanced", td_up: "Call of the day: up to {p}", td_dn: "Call of the day: down to {p}", td_exp: "experiment",
    gy_link: "🪦 Strategy graveyard: what we tested and threw away",
    mv_prices: "Prices", mv_scr: "Screener", sc_title: "Futures screener", sc_sub: "{n} coins · Binance", sc_hot: "Unusual right now",
    sc_load: "Collecting data for every coin…", sc_calm: "Calm right now: nothing unusual.", sc_err: "Could not get Binance Futures data. Try again later.",
    sc_one: "one anomaly", sc_t_vol: "💥 Volume spike", sc_t_fl: "🔥 Longs overpay", sc_t_fs: "🧊 Shorts overpay", sc_t_oiu: "📈 OI rising",
    sc_t_oid: "📉 OI falling", sc_t_oi1: "⚡ OI in 1h", sc_t_cl: "🐑 Crowd is long", sc_t_cs: "🐻 Crowd is short",
    sc_f_all: "All", sc_f_hot: "🔥 Unusual", sc_f_vol: "💥 Volume", sc_f_oi: "📈 OI", sc_f_fund: "💸 Funding", sc_f_crowd: "🐑 Crowd",
    sc_c_coin: "Coin", sc_c_fund: "Funding", sc_c_oi: "OI 24h", sc_c_vol: "Volume", sc_c_crowd: "Longs",
    sc_note: "Funding per 8h. OI is open interest. Volume: last hour vs the 24h average. Longs: share of accounts that are long. Data, not a signal.",
    dn_title: "Support the project", dn_text: "The bot is free and has no ads. If it helped you, you can support the author. This is not a payment for signals: everything is already open to everyone.",
    dn_net: "TRC20 network (Tron)", dn_copy: "Copy address", dn_copied: "Copied", dn_manual: "Select the address and copy it by hand",
    dn_warn: "Send only USDT and only on the TRC20 network. Another coin or network and the transfer is lost.", dn_foot: "☕ support",
    cy_title: "Live carry check", cy_row: "Carry: {r} in {w} wk", cy_left: "decision in {n} d",
    cy_sub: "Paper account since {s}, after costs and funding. Week {w} of 6.",
    cy_rule: "Pass rule written before the start: after 6 weeks the account is up and no week is worse than −5%. Decision on 11 Jan 2027.",
    cy_what: "The only strategy that passed the history test: every week long the coins with low funding, short the ones with high funding, so the market barely matters. No money involved.",
    tab_liq: "Liquidations", lq_title: "Liquidation map", lq_load: "Loading candles…", lq_nodata: "No data for this coin.",
    lq_above: "Most short liquidations above:", lq_below: "Most long liquidations below:", lq_mag_up: "shorts ↑", lq_mag_dn: "longs ↓",
    lq_note: "Estimate: each candle's volume in the window is treated as opened with x10-x100 leverage; levels price already crossed are removed. The longer the bar, the more positions get force-closed there. Price often gets pulled toward these clusters. A model, not exchange data, and not an entry signal.",
    lqw_12h: "12h", lqw_24h: "24h", lqw_48h: "48h", lqw_3d: "3d", lqw_1w: "1w", lqw_2w: "2w",
    cv_title: "Equity curve, R", cv_all: "all", cv_dd: "max drawdown", cv_1m: "per $1M turnover",
    test_mode: "Observation, not a recommendation: no signal type has passed the 12-month backtest yet, training pushes only for waves and the friend setup",
    obs_tag: "observation, not a recommendation", sg_type_since: "{type} · since {d}",
    mf_bear: "Bear market: longs = against the market", mf_bull: "Bull market: shorts = against the market",
    mf_side: "Sideways: both directions are with the market", mf_none: "No market data",
    against: "⚠️ against the market", sg_with: "With market", sg_against: "Against market",
    wave_badge: "🌊 Wave 3", sg_breakout: "Breakout", sg_wave: "Wave 3", target: "Target", ss_tp: "target hit", su_tp: "target",
    sg_since: "Since {d}", sg_7d: "Last 7 days", sg_n: "Signals", sg_closed: "Closed", sg_win: "Win rate", sg_avg: "Avg R",
    sg_tot: "Total R", sg_slip: "With 0.05% slippage on entry and exit", sg_few: "Not enough data yet, stats are still building.", f_all: "All", f_open: "Open", f_closed: "Closed",
    ss_open: "open", ss_tp1: "TP1 hit, stop at breakeven", ss_tp1_be: "TP1 hit, closed at breakeven", ss_tp2: "TP2 hit",
    ss_stop: "stopped out", ss_expired: "closed on time", ss_time: "closed on time", sg_size: "Size {n} USDT · margin 5x {m} USDT (${r} risk, training)",
    sg_now: "Now", sg_exit: "Exit", sg_empty: "No open signals right now. The scanner checks the market every hour at :35.",
    sg_latest: "Latest closed", sg_nomatch: "No signals for this filter.", sg_more: "Show more",
    slow_title: "Slow bot (1D)", slow_sleep: "Asleep: the market is bearish, the bot only buys upside breakouts.",
    nobot_k: "Slow bot", nobot: "The slow bot (1D) doesn't trade this coin. Here: intraday signals, the chart and waves.",
    tab_waves: "Waves", w_title: "Elliott waves", w_search: "Coin: BTC, ETH, SOL…", w_btn: "🌊 {coin} waves",
    w_nomatch: "Not one of the HashHedge pairs", w_imp_lg: "Impulse 1-5", w_zone_lg: "Possible bounce zone 50–61.8%",
    w_cancel_lg: "Scenario invalidation", w_cancel: "invalidation", w_loading: "Loading candles…",
    w_nodata: "No Binance candles for this coin on this timeframe.", w_few: "Too few swings to label.",
    w_up: "up", w_down: "down", w_below: "below", w_above: "above",
    w_done: "5 waves {d} complete, a correction is under way, price near {lvl}%.", w_ret: "5 waves {d} complete, a correction is under way, {n}% retraced.",
    w_beyond: "5 waves {d} complete, but price went past the end of wave 5: the impulse may be extending.",
    w_broken: "5 waves {d} formed, but price moved past the start of wave 1: scenario invalidated.",
    w_zone_txt: "Bounce zone 50–61.8%: {a}–{b}. Invalidation {side} {z}.",
    w_noimp: "No clear 5-wave impulse; the last 3 swings are labelled A-B-C.",
    w_note: "Automatic labels by Elliott's rules, not an entry signal. Our test: trading the waves showed no steady profit.",
    tab_market: "Market", tab_signal: "Signal", tab_positions: "Positions", tab_overview: "Overview", tab_news: "News",
    news_all: "All", news_mine: "My coins", news_none: "No news yet.", news_coin: "{coin} news",
    news_coin_none: "No news in 7 days", news_meta: "{n} headlines in 7 days · CoinDesk, Cointelegraph, Decrypt, Binance",
    delisting: "⚠ delisting", ago_m: "{n} min ago", ago_h: "{n} h ago", ago_d: "{n} d ago", ago_now: "just now",
    liq_title: "Liquidation levels", liq_long: "longs", liq_short: "shorts", liq_lev: "Leverage", liq_px: "Liquidation price", liq_dist: "Distance",
    liq_hint: "Calculated from the current price: where a position opened now with this leverage gets closed (1 / leverage, no maintenance margin or fees). Not real exchange liquidations.",
    liq_stop: "signal stop", macro_title: "Macro events this week", macro_high: "high", macro_med: "medium", macro_done: "already out",
    macro_fc: "forecast", macro_prev: "prev", macro_none: "No more important events this week",
    bubbles_btn: "Bubbles", bubbles_full: "Bubbles full screen", close: "Close", theme_dark: "Dark theme", theme_light: "Light theme", heat_title: "Heatmap",
    heat_hint: "Area is 24h volume, colour the {p} change. Tap a coin.", heat_loading: "loading {p} changes…",
    fng_title: "Fear & Greed Index", fng_yday: "Yesterday", fng_week: "Last week", fng_30: "Last 30 days",
    fng_ef: "Extreme Fear", fng_f: "Fear", fng_n: "Neutral", fng_g: "Greed", fng_eg: "Extreme Greed",
    bubble_hint: "Size and colour: the {p} change. <i class=\"ring\"></i> within {n}% of a breakout. Tap a coin.",
    bubble_loading: "loading {p} changes…", bubble_aria: "Coin bubbles: size is volume, colour is price change",
    search: "Search coin", near_title: "Closest to a breakout",
    near_explain: "Coins are sorted by their distance to the 20-day high. A LONG signal comes when a daily " +
      "candle (close at 00:00 UTC) closes above that level. A full bar means the price is at the level, an " +
      "empty one 20% or more away.",
    show_all: "Show all {n}", show_top: "Show top 10 only",
    live: "live", polling: "prices every minute", data_at: "data {t}", to_breakout: "to breakout", above: "above level",
    bull: "bull", bear: "bear", side: "sideways", nodata: "no data",
    chip_wait: "WAITING", chip_long: "LONG OPEN",
    entry: "Entry", stop: "Stop", now: "Now", take: "Take", trailing: "trailing",
    lv20: "20-candle levels (guide, not a signal)", bot_level: "bot level (1D)", proj_level: "projected level",
    lvl_drop: "The level will drop: {list}.", lvl_step: "in {n} to {p}", lvl_same: "The level won't change in the next 10 days.",
    no_signal_k: "No signal", no_signal: "The coin is {x}% below its 20-day high ({lvl}). The bot only buys an upside breakout.",
    st_far: "far", st_near: "close", st_at: "at level", st_above: "above level", drop_soon: "↓ {p} in {n} d",
    plan: "plan if it breaks out", plan_close: "plan at today's close",
    f_skip: "Candle {x} ATR (filter {f} ATR): entry will be skipped", f_ok: "Candle {x} ATR: filter passed, BUY at the daily close",
    pos_note: "position {v} since {date}", level: "breakout",
    wait: "Waiting for a daily close above {lvl}, {d}% to go.",
    above_now: "Price is above {lvl}: a signal comes if the daily candle closes above it (close at 00:00 UTC).",
    above_skip: "Price is above {lvl}, but today's candle is {x} ATR: if it closes like this, the bot will skip the entry.",
    in_pos: "Position {v} opened {date}: now {r}, stop {stop}.",
    no_pos: "No open positions. The bot is waiting for a breakout.", since: "since {date}",
    bot_results: "Bot results", br_head: "Virtual $10,000 account, 0.5% risk per trade (strategy B)",
    br_since: "Start", br_trades: "Closed trades", br_win: "Win rate", br_r: "Total R", br_bal: "Balance", br_dd: "Drawdown",
    br_none: "No closed trades yet. The bot has been trading since {d} and is waiting for its first breakout.",
    rs_stop: "stop", rs_be: "breakeven stop", rs_trail: "trailing", br_now: "now",
    setups_title: "Intraday signals", setups_explain: "An intraday signal: a 1H or 4H candle closes above the high (LONG) or below " +
      "the low (SHORT) of the previous 20 candles, with volume at least 1.5× the average and a range under 2.5 ATR. Stop 1.5 ATR, " +
      "TP1 +1.5R (close half, stop to breakeven), TP2 +3R. Position size for $10 risk (training), stats in R. At most 24 hours in the trade: if neither " +
      "a take profit nor the stop is hit within 24 hours, the signal is closed at the market. A new strategy, stats are still " +
      "building: results are checked on 5-minute candles after a 0.06% round-trip fee.",
    setups_none: "No open signals. The scanner checks 1H and 4H candles every hour.", setups_more: "Show all {n}", setups_less: "Show less",
    setups_line: "Live since {d}: signals {n} · closed {c} · win rate {w} · average {a} · total {t}",
    setups_empty: "No live signals since {d} yet.",
    setups_dry: "Check before going live ({a}–{b}, dry run, not part of live): {n} setups · win rate {w} · average {r} · total {t}",
    setups_cell: "{n} · {w} · avg {a}", setups_not: "A new strategy, stats are still building.", setup_lbl: "signal",
    su_open: "open", su_stop: "stop", su_tp1_be: "TP1 → breakeven", su_tp2: "TP2", su_expired: "closed at 24 h", su_time: "closed at 24 h", su_tp1: "TP1 taken", su_left: "closes in {n}", su_left_order: "order for {n} more", su_pending: "limit order on the line", ss_pending: "limit order on the line",
    su_time48: "closed at 48 h", ss_tp1_time: "TP1, then on time", su_tp1_time: "TP1 → 48 h",
    friend_badge: "🤝 Friend's setup (observation)", sg_friend: "Friend's setup (shorts only)", friend_note: "Observation for 4–6 weeks, not a recommendation", su_soon: "closing", u_h: "{n} h", u_m: "{n} min",
    su_now: "Now {r}", su_until: "until {d}", rvol: "volume ×{x}", side_long: "LONG", side_short: "SHORT",
    i_entered: "I entered", my_trades: "My trades", bot_positions: "Bot positions", f_entry: "Entry price", f_stop: "Stop",
    f_size: "Size, USDT", f_save: "Save", f_hint: "Default risk $50 (0.5% of $10,000), like the bot. Fees are not included.",
    f_hint_sg: "Default risk ${r} (training). Fees are not included.",
    f_bad: "Check the numbers: the stop must be below the entry and the size above zero.", my_none: "No open trades. Tap \u201cI entered\u201d on the Signal tab.",
    closed_btn: "Closed", delete_btn: "Delete", ask_exit: "Exit price for {coin}:", ask_delete: "Delete the {coin} trade without adding it to the history?",
    to_stop: "to stop", to_tp1: "to TP1", size: "size", result: "Result", my_entry: "my entry", bot_entry: "bot entry", me: "me", bot: "bot",
    history_t: "My trade history", summary: "Trades: {n} · winners {w}% · {r} · {u}", export_btn: "Export", import_btn: "Import",
    imported: "Trades imported: {n}", import_bad: "This file does not look like a journal export.", opened: "opened {d}", closed_at: "closed {d}",
    risk: "Risk", tp_hit: "TP{n} hit", be: "stop at breakeven", not_in_ch: "outside the challenge",
    challenge: "Challenge", phase: "phase", attempt: "attempt", target: "Target", daily: "Daily loss",
    maxloss: "Max loss", days: "Trading days", passed: "BOTH PHASES PASSED", balance: "balance",
    curve: "Equity curve", curve_hint: "The curve appears after a few daily closes.",
    history: "Signal history", no_history: "No trades yet.",
    OPEN: "entry", TP1: "TP1", TP2: "TP2", CLOSE_STOP: "stop", CLOSE_BE: "breakeven", CLOSE_TRAIL: "trailing",
    loading: "loading…", load_fail: "Could not load data.json",
  },
};

const S = {
  data: null, live: {}, liveOk: false,
  lang: (new URLSearchParams(location.search).get("lang") || storeGet("lang") ||
         (navigator.language || "ru").slice(0, 2)) === "ru" ? "ru" : "en",
  theme: document.documentElement.getAttribute("data-theme") === "dark" ? "dark" : "light",
  tab: "signals", prevTab: "signals", coinPushed: false, sgFilter: "all", sgShown: 20, coin: null, query: "", klines: {}, chart: null, curveChart: null, showAll: false,
  news: null, wCoin: null, wTf: "4h", wKey: null, wChart: null, wk: {}, tf: "1d", series: null, dirty: new Set(), flash: {}, lastSlow: 0,
  setupView: null, setupsAll: false,
};

function storeGet(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
function storeSet(k, v) { try { localStorage.setItem(k, v); } catch (e) { /* private mode */ } }
const $ = (id) => document.getElementById(id);
const t = (k, vars) => (I18N[S.lang][k] || k).replace(/\{(\w+)\}/g, (_, n) => (vars && n in vars ? vars[n] : ""));
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

/* ---------- formatting: numbers never wrap and are never cut ---------- */

/** >=1000: 2 decimals with separators; 10..1000: 2 decimals; 1..10: 3 decimals; <1: 4 significant digits. */
function fmtNum(p) {
  if (p == null || !isFinite(p)) return "—";
  const a = Math.abs(p);
  if (a >= 1000) return p.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  if (a >= 10) return p.toFixed(2);
  if (a >= 1) return p.toFixed(3);
  if (a === 0) return "0";
  return p.toFixed(Math.min(12, 3 - Math.floor(Math.log10(a)))).replace(/0+$/, "").replace(/\.$/, "");
}
const fmt = (p) => (p == null || !isFinite(p) ? "—" : (p < 0 ? "−$" : "$") + fmtNum(Math.abs(p)));
const sgn = (x, d = 2) => (x >= 0 ? "+" : "−") + Math.abs(x).toFixed(d);
const cls = (x) => (x >= 0 ? "up" : "down");
const N = (text, extra = "") => `<span class="num ${extra}">${text}</span>`;   // every number goes through here
/** A live number: updated in place by the WebSocket (data-px = price, data-chg = 24h change of `sym`). */
const NL = (kind, sym, text, extra = "") => `<span class="num ${extra}" data-${kind}="${esc(sym)}">${text}</span>`;

/** Coin icons shipped in icons/ (cryptocurrency-icons 0.18.1, CC0): lowercase ticker = symbol without "USDT". */
const ICONS = new Set("btc eth sol bnb xrp ada doge link ltc avax dot trx atom xlm aave uni zec bch ankr ape chz comp dash enj fil gmt grt icp iost lpt lsk mana neo ong sand stx uma vet zrx 1inch".split(" "));
const ticker = (sym) => sym.replace(/USDT$/, "").toLowerCase();

/** The coin's round icon, or a letter badge on a stable colour derived from the symbol. size: "xs" (20px), "sm" (28px), "lg" (40px). */
function badge(sym, coin, size = "sm") {
  const tk = ticker(sym);
  if (ICONS.has(tk)) return `<img class="cbadge cicon ${size}" src="icons/${tk}.svg" alt="" width="40" height="40" loading="lazy">`;
  let h = 0;
  for (const c of sym) h = (h * 31 + c.charCodeAt(0)) % 360;
  return `<span class="cbadge ${size}" style="background:linear-gradient(135deg,hsl(${h},62%,52%),hsl(${(h + 30) % 360},62%,38%))">${esc(coin[0])}</span>`;
}

const TOP_N = 10;
/** Traded by the slow bot (strategy B)? The other HashHedge coins are scanner-only (intraday signals, waves). */
const isBot = (sym) => !!S.bySym[sym] && S.bySym[sym].bot !== false;
/** The Overview's heatmap and bubbles keep the bot's coins. */
const ovSyms = () => S.data.symbols.filter((s) => s.bot !== false);

/* ---------- theme: light (default) / dark. CSS has the tokens; this palette is for what JS draws (charts, canvas, SVG). */
const PALETTES = {
  dark: { up: "#22d38a", down: "#ff5a6a", blue: "#4c8dff", gold: "#f5b942", text: "#f2f5fb", muted: "#9aa6bd", card: "#18213a",
    fg: "255,255,255", upRgb: "34,211,138", downRgb: "255,90,106", noneRgb: "154,166,189",
    heatBase: [31, 42, 71], heatUp: [22, 170, 108], heatDown: [214, 64, 82], heatNone: "rgb(38,48,74)",
    bubbleFill: [0.16, 0.5, 0.06, 0.22], bubbleText: "#f2f5fb", bubbleText2: "rgba(242,245,251,0.85)",
    zoneFillOff: 0.32, meta: "#0a0f1e", bar: "black" },
  light: { up: "#0a8754", down: "#d42a43", blue: "#2563eb", gold: "#c98a00", text: "#0f172a", muted: "#5b6578", card: "#f4f6fa",
    fg: "15,23,42", upRgb: "10,135,84", downRgb: "212,42,67", noneRgb: "120,130,150",
    heatBase: [232, 236, 243], heatUp: [10, 135, 84], heatDown: [212, 42, 67], heatNone: "rgb(232,236,243)",
    bubbleFill: [0.1, 0.42, 0.04, 0.2], bubbleText: "#0f172a", bubbleText2: "rgba(15,23,42,0.8)",
    zoneFillOff: 0.28, meta: "#ffffff", bar: "default" },
};
const PAL = () => PALETTES[S.theme] || PALETTES.light;

function setTheme(th) {
  S.theme = th === "dark" ? "dark" : "light";
  storeSet("meller_theme", S.theme);
  const d = document.documentElement;
  d.setAttribute("data-theme", S.theme);
  const meta = (name, v) => {
    let m = document.querySelector(`meta[name="${name}"]`);
    if (!m) { m = document.createElement("meta"); m.name = name; document.head.appendChild(m); }
    m.content = v;
  };
  meta("theme-color", PAL().meta);
  meta("apple-mobile-web-app-status-bar-style", PAL().bar);
  meta("color-scheme", S.theme);
  $("theme").setAttribute("aria-label", t(S.theme === "dark" ? "theme_light" : "theme_dark"));
  S.fngKey = null;                                           // the dial and the 30-day chart are SVG with theme colours
  destroyCharts();
  render();
  if (B.open) drawBubbles();
}

const CHART_THEME = () => ({
  autoSize: true,                                   // sized from its container: never wider than the screen
  layout: { background: { type: "solid", color: PAL().card }, textColor: PAL().muted, fontSize: 11 },
  grid: { vertLines: { color: `rgba(${PAL().fg},0.05)` }, horzLines: { color: `rgba(${PAL().fg},0.06)` } },
  rightPriceScale: { borderColor: `rgba(${PAL().fg},0.1)` }, timeScale: { borderColor: `rgba(${PAL().fg},0.1)` },
  localization: { locale: S.lang === "ru" ? "ru-RU" : "en-US" },
});

/* ---------- data ---------- */

async function loadData() {
  const r = await fetch("data.json?" + Date.now(), { cache: "no-store" });
  if (!r.ok) throw new Error("HTTP " + r.status);
  S.data = await r.json();
  S.bySym = Object.fromEntries(S.data.symbols.map((s) => [s.symbol, s]));
}

async function loadLive() {
  if (new URLSearchParams(location.search).has("offline")) { S.liveOk = false; return; }   // test the fallback
  const q = "?symbols=" + encodeURIComponent(JSON.stringify(S.data.symbols.map((s) => s.symbol)));
  for (const host of ["https://api.binance.com", "https://data-api.binance.vision"]) {
    try {
      const r = await fetch(host + "/api/v3/ticker/24hr" + q);
      if (!r.ok) continue;
      const rows = await r.json();
      S.live = Object.fromEntries(rows.map((x) => [x.symbol, { price: +x.lastPrice, change: +x.priceChangePercent, qv: +x.quoteVolume, v: +x.volume }]));
      S.liveOk = true;
      S.host = host;
      return;
    } catch (e) { /* blocked or offline: try the next host, then fall back to data.json */ }
  }
  S.liveOk = false;
}

const TFS = [["15m", "15m"], ["1h", "1H"], ["4h", "4H"], ["1d", "1D"]];
const kkey = (sym, tf) => (tf === "1d" ? sym : `${sym}|${tf}`);      // daily candles keep their key: the 2 ATR filter reads them
const hasSpot = (sym) => !!S.live[sym];                               // Binance spot data (REST and WebSocket) for this coin

async function loadKlines(sym, tf = "1d") {
  const c = S.klines[kkey(sym, tf)];
  if (c && Date.now() - c.at < 5 * 60 * 1000) return c.rows;
  if (S.liveOk && hasSpot(sym)) {
    try {
      const r = await fetch(`${S.host}/api/v3/klines?symbol=${sym}&interval=${tf}&limit=${tf === "1d" ? 120 : 300}`);
      if (r.ok) {
        const rows = (await r.json()).map((k) => ({ time: k[0] / 1000, open: +k[1], high: +k[2], low: +k[3], close: +k[4] }));
        S.klines[kkey(sym, tf)] = { at: Date.now(), rows };
        return rows;
      }
    } catch (e) { /* fall back below */ }
  }
  if (tf !== "1d") return [];
  return S.bySym[sym].ohlc.map(([d, o, h, l, cl]) => ({ time: d, open: o, high: h, low: l, close: cl }));
}

/* ---------- live prices: one Binance WebSocket (miniTicker for every coin with spot data, kline of the open chart) ---------- */

const WS_URL = "wss://stream.binance.com:9443/stream";
const WS = { sock: null, ok: false, tries: 0, timer: null, kline: null, id: 1, msgs: 0, klines: 0 };

function wsConnect() {
  if (document.hidden || WS.sock || new URLSearchParams(location.search).has("nows")) return;
  const syms = Object.keys(S.live);
  if (!syms.length) return;
  let sock;
  try { sock = new WebSocket(`${WS_URL}?streams=` + syms.map((s) => s.toLowerCase() + "@miniTicker").join("/")); }
  catch (e) { wsRetry(); return; }
  WS.sock = sock;
  sock.onopen = () => {
    WS.ok = true; WS.tries = 0;
    if (WS.kline) wsSend("SUBSCRIBE", [WS.kline]);
    renderHeader();
  };
  sock.onmessage = (ev) => {
    let m;
    try { m = JSON.parse(ev.data); } catch (e) { return; }
    const d = m && m.data;
    if (!d) return;
    WS.msgs++;
    if (d.e === "24hrMiniTicker") onTick(d);
    else if (d.e === "kline") onKline(d);
  };
  sock.onclose = () => {
    WS.sock = null;
    const was = WS.ok;
    WS.ok = false;
    if (was) renderHeader();
    wsRetry();
  };
  sock.onerror = () => { try { sock.close(); } catch (e) { /* closing anyway */ } };
}
function wsRetry() {                                          // 1, 2, 4 ... 30 s; polling covers the gap
  if (document.hidden) return;
  clearTimeout(WS.timer);
  WS.timer = setTimeout(wsConnect, Math.min(30000, 1000 * 2 ** WS.tries++));
}
function wsClose() {
  clearTimeout(WS.timer);
  if (WS.sock) { WS.sock.onclose = null; try { WS.sock.close(); } catch (e) { /* gone */ } WS.sock = null; }
  WS.ok = false;
}
function wsSend(method, params) {
  if (WS.sock && WS.sock.readyState === 1) WS.sock.send(JSON.stringify({ method, params, id: WS.id++ }));
}
/** Follow the kline stream of the open chart (none for coins without Binance spot data). */
function wsKline(sym, tf) {
  const s = sym && hasSpot(sym) ? `${sym.toLowerCase()}@kline_${tf}` : null;
  if (s === WS.kline) return;
  if (WS.kline) wsSend("UNSUBSCRIBE", [WS.kline]);
  WS.kline = s;
  if (s) wsSend("SUBSCRIBE", [s]);
}

function onTick(d) {
  const sym = d.s, p = +d.c, o = +d.o, old = S.live[sym];
  if (!old || !(p > 0)) return;
  if (p !== old.price) S.flash[sym] = p > old.price ? "up" : "down";
  S.live[sym] = { price: p, change: o > 0 ? 100 * (p / o - 1) : old.change, qv: +d.q > 0 ? +d.q : old.qv, v: +d.v > 0 ? +d.v : old.v };
  S.dirty.add(sym);
}

function onKline(d) {
  const k = d.k;
  if (!k) return;
  WS.klines++;
  const bar = { time: k.t / 1000, open: +k.o, high: +k.h, low: +k.l, close: +k.c };
  const c = S.klines[kkey(d.s, k.i)];
  if (c && c.rows.length) {                                   // keep the cache current (the 2 ATR filter reads the daily one)
    const last = c.rows[c.rows.length - 1];
    if (last.time === bar.time) c.rows[c.rows.length - 1] = bar; else if (bar.time > last.time) c.rows.push(bar);
  }
  if (S.lv && S.lv.sym === d.s && S.lv.tf === k.i) updateLv20();       // a candle closed / a new one began: levels move
  if (S.series && d.s === S.coin && k.i === S.tf) { try { S.series.update(bar); } catch (e) { /* older bar */ } }
}

/** Apply the queued price changes: numbers in place every second, heavier parts at most every 2 s. */
function applyLive() {
  if (!S.data || !S.dirty.size) return;
  const dirty = new Set(S.dirty);
  S.dirty.clear();
  let fit = false;
  for (const sym of dirty) {
    const px = price(sym), ch = change(sym), f = S.flash[sym];
    delete S.flash[sym];
    document.querySelectorAll(`[data-px="${sym}"]`).forEach((el) => {
      el.textContent = fmt(px);
      if (f) { el.classList.remove("flash-up", "flash-down"); void el.offsetWidth; el.classList.add("flash-" + f); }
      fit = true;
    });
    if (ch != null) document.querySelectorAll(`[data-chg="${sym}"]`).forEach((el) => {
      el.textContent = sgn(ch) + "%";
      el.classList.toggle("up", ch >= 0);
      el.classList.toggle("down", ch < 0);
    });
    document.querySelectorAll(`[data-dist="${sym}"]`).forEach((el) => {
      el.innerHTML = distHtml(sym);
    });
    document.querySelectorAll(`[data-sgsym="${sym}"]`).forEach((el) => {
      const x = setupById(el.dataset.sid);
      if (x) el.innerHTML = sgLiveHtml(x);
    });
    document.querySelectorAll(`[data-srs="${sym}"]`).forEach((el) => {
      const x = setupById(el.dataset.sid);
      if (!x) return;
      const r = setupR(x, setupPx(x));
      el.textContent = sgn(r) + "R";
      el.classList.toggle("up", r >= 0);
      el.classList.toggle("down", r < 0);
    });
  }
  const now = Date.now();
  if (now - S.lastSlow >= 2000) {
    const mine = new Set(jLoad().map((x) => x.sym));
    if (S.tab === "signal" && dirty.has(S.coin)) {
      const L = levelsFor(S.coin);
      renderPlan(S.coin, L);
      S.lastSlow = now; fit = true;
    }
    if (S.tab === "positions" && [...dirty].some((s) => mine.has(s) || posOf(s))) {
      renderPositions();
      S.lastSlow = now; fit = true;
    }
  }
  if (fit) fitAll();
  if (B.still && bubblesOn()) drawBubbles();                  // reduced motion: no animation loop, redraw on new prices
  if (S.tab === "overview") for (const sym of dirty) heatTile(sym);
}

async function loadNews() {
  try {
    const r = await fetch("news.json?" + Date.now(), { cache: "no-store" });
    if (r.ok) {
      S.news = await r.json();
      S.news.items.sort((a, b) => Date.parse(b.published) - Date.parse(a.published));   // newest first, always
    }
  } catch (e) { /* no news: the tab says so */ }
}

const price = (sym) => (S.live[sym] ? S.live[sym].price : S.bySym[sym].last_close);
const change = (sym) => (S.live[sym] ? S.live[sym].change : null);
const dist = (sym) => 100 * (S.bySym[sym].level / price(sym) - 1);
const fill = (d) => Math.max(0, Math.min(1, 1 - Math.max(d, 0) / 20));
const posOf = (sym) => {
  const ps = S.data.positions.filter((p) => p.symbol === sym);
  return ps.find((p) => p.variant === "B") || ps[0] || null;
};

/** The trade's R if what is left were closed at `px` now (paper.open_r with the HashHedge fee and slippage). */
function liveR(p, px) {
  const { fee, slippage } = S.data.rules;
  const f = px * (1 - slippage);
  return p.booked_r + p.rem * ((f - p.entry - fee * (p.entry + f)) / p.risk) - p.unbooked_r;
}

/* ---------- header ---------- */

function renderHeader() {
  const m = S.data.market;
  const pill = $("market");
  pill.className = "pill " + (m ? m.state : "");
  pill.innerHTML = m
    ? `<span class="dot"></span><span class="word">${esc(t(m.state))}</span>${N(sgn(m.pct, 1) + "%")}`
    : esc(t("nodata"));
  pill.title = m ? `BTC ${fmt(m.btc)} vs 200-day ${fmt(m.sma200)}` : "";
  const u = new Date(S.data.updated), p2 = (n) => String(n).padStart(2, "0");
  const when = `${p2(u.getDate())}.${p2(u.getMonth() + 1)} ${p2(u.getHours())}:${p2(u.getMinutes())}`;
  $("status").innerHTML = WS.ok ? `<span class="dot"></span>${esc(t("live"))}`
    : S.liveOk ? esc(t("polling")) : esc(t("data_at", { t: when }));
  $("lang").textContent = S.lang === "ru" ? "EN" : "RU";
  document.documentElement.lang = S.lang;
  document.querySelectorAll("[data-t]").forEach((el) => { el.textContent = t(el.dataset.t); });
}

/* ---------- Рынок ---------- */

function sparkline(sym) {
  const s = S.bySym[sym];
  const pts = s.closes.slice();
  if (S.live[sym]) pts.push(S.live[sym].price);
  const lo = Math.min(...pts, s.level), hi = Math.max(...pts, s.level);
  const w = 200, h = 34, k = (v) => h - 3 - ((v - lo) / (hi - lo || 1)) * (h - 6);
  const line = pts.map((v, i) => `${((i / (pts.length - 1)) * w).toFixed(1)},${k(v).toFixed(1)}`).join(" ");
  const col = pts[pts.length - 1] >= pts[0] ? PAL().up : PAL().down;
  return `<svg class="spark" viewBox="0 0 ${w} ${h}" preserveAspectRatio="none" aria-hidden="true">
    <polyline points="0,${h} ${line} ${w},${h}" fill="${col}" fill-opacity="0.08" stroke="none"/>
    <line x1="0" x2="${w}" y1="${k(s.level)}" y2="${k(s.level)}" stroke="${PAL().blue}" stroke-width="1.2" stroke-dasharray="4 4" vector-effect="non-scaling-stroke"/>
    <polyline points="${line}" fill="none" stroke="${col}" stroke-width="1.8" vector-effect="non-scaling-stroke" stroke-linejoin="round"/></svg>`;
}

const barClass = (d) => (d <= S.data.rules.near_pct ? "near" : d <= 10 ? "mid" : "");

function renderMarket() {
  if (!S.mView) S.mView = storeGet("meller_mview") === "scr" ? "scr" : "prices";
  const scr = S.mView === "scr";
  $("m-seg").innerHTML = `<button type="button" data-mv="prices" class="${scr ? "" : "on"}">💲 ${esc(t("mv_prices"))}</button><button type="button" data-mv="scr" class="${scr ? "on" : ""}">🔎 ${esc(t("mv_scr"))}</button>`;
  $("m-prices").hidden = scr; $("scr").hidden = !scr;
  if (scr) { renderScreener(); scrLoad(); return; }
  $("search").placeholder = t("search");
  $("near-title").textContent = t("near_title");
  $("near-explain").textContent = t("near_explain");
  const q = S.query.trim().toUpperCase();
  const all = S.data.symbols
    .filter((s) => !q || s.coin.includes(q) || s.symbol.includes(q))
    .map((s) => ({ s, d: dist(s.symbol) }))
    .sort((a, b) => a.d - b.d);
  const rows = q || S.showAll ? all : all.filter((x) => isBot(x.s.symbol)).slice(0, TOP_N);   // top list: the bot's coins       // a search always shows every match
  const more = $("more");
  more.hidden = !!q || all.length <= TOP_N;
  more.textContent = S.showAll ? t("show_top") : t("show_all", { n: all.length });
  $("coins").innerHTML = rows.map(({ s, d }) => {
    const ch = change(s.symbol), pos = posOf(s.symbol);
    return `<li class="row" data-sym="${esc(s.symbol)}">
      <div class="l1">${badge(s.symbol, s.coin)}<span class="cname">${esc(s.coin)}</span>
        ${pos ? `<span class="vbadge">${esc(pos.variant)}</span>` : ""}
        ${ch == null ? "" : NL("chg", s.symbol, sgn(ch) + "%", "chg " + cls(ch))}
        ${NL("px", s.symbol, fmt(price(s.symbol)), "price")}</div>
      <div class="l2">${sparkline(s.symbol)}
        <div class="dist" data-dist="${esc(s.symbol)}">${distHtml(s.symbol)}</div></div>
    </li>`;
  }).join("");
}



/* ---------- Screener (Market tab, "Screener" view): Binance USDS-M data for the bot's coins ----------
 * bulk: premiumIndex (funding), ticker/24hr (price change); per coin: OI history 1h x25, taker volume 1h x25,
 * account long/short 1h x1. Cached 5 minutes, loaded only while the view is open, 6 requests at a time. */
const SCR = { at: 0, busy: false, rows: {}, done: 0, total: 0, err: false, sort: storeGet("meller_scr_sort") || "score", f: "all" };
const FAPI = "https://fapi.binance.com";
const fj = (u) => fetch(FAPI + u).then((r) => (r.ok ? r.json() : null)).catch(() => null);
async function scrLoad() {
  if (SCR.busy || (Date.now() - SCR.at < 5 * 60 * 1000 && SCR.done)) return;
  SCR.busy = true; SCR.err = false;
  const [pi, tk] = await Promise.all([fj("/fapi/v1/premiumIndex"), fj("/fapi/v1/ticker/24hr")]);
  if (!pi || !tk) { SCR.busy = false; SCR.err = true; renderScreener(); return; }
  const fund = {}, chg = {};
  pi.forEach((x) => { fund[x.symbol] = +x.lastFundingRate * 100; });
  tk.forEach((x) => { chg[x.symbol] = +x.priceChangePercent; });
  const list = ovSyms().map((s) => {
    const base = s.symbol.replace(/USDT$/, "");
    const fs = fund[s.symbol] != null ? s.symbol : fund["1000" + base + "USDT"] != null ? "1000" + base + "USDT" : null;
    return { sym: s.symbol, coin: s.coin, fs };
  }).filter((x) => x.fs);
  SCR.total = list.length; SCR.done = 0;
  let i = 0, lastPaint = 0;
  const work = async () => {
    while (i < list.length) {
      const x = list[i++], q = `symbol=${x.fs}&period=1h`;
      const [oi, tv, ls] = await Promise.all([fj(`/futures/data/openInterestHist?${q}&limit=25`), fj(`/futures/data/takerlongshortRatio?${q}&limit=25`),
        fj(`/futures/data/globalLongShortAccountRatio?${q}&limit=1`)]);
      const r = { sym: x.sym, coin: x.coin, f: fund[x.fs], ch: chg[x.fs] };
      if (oi && oi.length > 2) { const v = oi.map((o) => +o.sumOpenInterestValue), n = v.length - 1;
        r.oi = v[n]; r.oi24 = (v[n] / v[0] - 1) * 100; r.oi1 = (v[n] / v[n - 1] - 1) * 100; }
      if (tv && tv.length > 4) { const v = tv.map((o) => +o.buyVol + +o.sellVol), last = v[v.length - 1], prev = v.slice(0, -1);
        const avg = prev.reduce((a, b) => a + b, 0) / prev.length; r.rv = avg > 0 ? last / avg : null; r.vols = v; }
      if (ls && ls[0]) r.L = +ls[0].longAccount * 100;
      r.tags = scrTags(r); r.score = r.tags.reduce((a, g) => Math.max(a, g.s), 0);
      SCR.rows[x.sym] = r; SCR.done++;
      if (Date.now() - lastPaint > 700) { lastPaint = Date.now(); renderScreener(); }
    }
  };
  await Promise.all(Array.from({ length: 6 }, work));
  SCR.at = Date.now(); SCR.busy = false;
  renderScreener();
}
/** What is unusual about one coin: tags with a strength 0..1+ (1 = clearly unusual). */
function scrTags(r) {
  const g = [];
  if (r.rv != null && r.rv >= 2) g.push({ k: "vol", s: r.rv / 3, big: "×" + r.rv.toFixed(1), txt: t("sc_t_vol") });
  if (r.f != null && Math.abs(r.f) >= 0.02) g.push({ k: r.f > 0 ? "fl" : "fs", s: Math.abs(r.f) / 0.04, big: (r.f > 0 ? "+" : "−") + Math.abs(r.f).toFixed(3) + "%", txt: t(r.f > 0 ? "sc_t_fl" : "sc_t_fs") });
  if (r.oi24 != null && Math.abs(r.oi24) >= 10) g.push({ k: r.oi24 > 0 ? "oiu" : "oid", s: Math.abs(r.oi24) / 18, big: (r.oi24 > 0 ? "+" : "−") + Math.abs(r.oi24).toFixed(0) + "%", txt: t(r.oi24 > 0 ? "sc_t_oiu" : "sc_t_oid") });
  if (r.oi1 != null && Math.abs(r.oi1) >= 3) g.push({ k: "oi1", s: Math.abs(r.oi1) / 5, big: (r.oi1 > 0 ? "+" : "−") + Math.abs(r.oi1).toFixed(1) + "%", txt: t("sc_t_oi1") });
  if (r.L != null && (r.L >= 75 || r.L <= 35)) g.push({ k: r.L >= 75 ? "cl" : "cs", s: r.L >= 75 ? (r.L - 60) / 20 : (50 - r.L) / 20, big: Math.round(r.L >= 75 ? r.L : 100 - r.L) + "%", txt: t(r.L >= 75 ? "sc_t_cl" : "sc_t_cs") });
  return g.sort((a, b) => b.s - a.s);
}
const SC_FILTERS = [["all", "sc_f_all"], ["hot", "sc_f_hot"], ["vol", "sc_f_vol"], ["oi", "sc_f_oi"], ["fund", "sc_f_fund"], ["crowd", "sc_f_crowd"]];
const scrMatch = (f, r) => f === "all" || (f === "hot" ? r.score >= 1 : f === "vol" ? r.rv >= 2 : f === "oi" ? Math.abs(r.oi24 || 0) >= 10 || Math.abs(r.oi1 || 0) >= 3
  : f === "fund" ? Math.abs(r.f || 0) >= 0.02 : f === "crowd" ? r.L >= 75 || r.L <= 35 : true);
const SC_TAGC = { vol: "#ffb02e", fl: "#ff3d6e", fs: "#22e3ff", oiu: "#b26bff", oid: "#7d8bff", oi1: "#ff6bd6", cl: "#ff3d6e", cs: "#3dffa0" };
function scrBars(v, col) {
  if (!v || !v.length) return "";
  const mx = Math.max(...v) || 1, w = 100 / v.length;
  return `<svg class="scbars" viewBox="0 0 100 28" preserveAspectRatio="none">${v.map((x, i) =>
    `<rect x="${(i * w + 0.6).toFixed(2)}" y="${(28 - (x / mx) * 26).toFixed(2)}" width="${(w - 1.2).toFixed(2)}" height="${((x / mx) * 26).toFixed(2)}" rx="0.8" fill="${i === v.length - 1 ? col : "rgba(255,255,255,.22)"}"/>`).join("")}</svg>`;
}
const scCell = (val, s, hue) => `<span class="scc" style="--a:${Math.min(1, Math.max(0, s)).toFixed(2)};--h:${hue}">${val}</span>`;
function renderScreener() {
  const box = $("scr"); if (!box || box.hidden) return;
  const rows = Object.values(SCR.rows);
  if (SCR.err && !rows.length) { box.innerHTML = `<div class="scr"><p class="scnote">${esc(t("sc_err"))}</p></div>`; return; }
  const hot = rows.filter((r) => r.score >= 1).sort((a, b) => b.score - a.score).slice(0, 8);
  const sg = (v, k = 1) => (v >= 0 ? "+" : "−") + Math.abs(v).toFixed(k) + "%";
  const time = SCR.at ? new Date(SCR.at).toLocaleTimeString(S.lang === "ru" ? "ru-RU" : "en-GB", { hour: "2-digit", minute: "2-digit" }) : "";
  const prog = SCR.busy ? `<div class="scprog"><i style="width:${SCR.total ? (100 * SCR.done / SCR.total).toFixed(0) : 0}%"></i></div>` : "";
  const cards = hot.map((r) => { const g = r.tags[0], col = SC_TAGC[g.k];
    return `<button type="button" class="schot" data-sym="${esc(r.sym)}" style="--c:${col}"><span class="sctag">${esc(g.txt)}</span>
      <span class="schc">${badge(r.sym, r.coin)}<b>${esc(r.coin)}</b><em class="${r.ch >= 0 ? "u" : "d"}">${r.ch == null ? "" : sg(r.ch)}</em></span>
      <span class="scbig">${esc(g.big)}</span>${g.k === "vol" ? scrBars(r.vols, col) : `<span class="scsub">${esc(r.tags.slice(1, 3).map((x) => x.txt + " " + x.big).join(" · ") || t("sc_one"))}</span>`}</button>`; }).join("");
  const key = { score: (r) => r.score, f: (r) => Math.abs(r.f || 0), oi: (r) => Math.abs(r.oi24 || 0), rv: (r) => r.rv || 0, L: (r) => Math.abs((r.L || 50) - 50), ch: (r) => Math.abs(r.ch || 0) }[SCR.sort] || ((r) => r.score);
  const list = rows.filter((r) => scrMatch(SCR.f, r)).sort((a, b) => key(b) - key(a));
  const hd = (k, lab) => `<button type="button" data-scs="${k}" class="${SCR.sort === k ? "on" : ""}">${esc(t(lab))}${SCR.sort === k ? " ↓" : ""}</button>`;
  box.innerHTML = `<div class="scr">
    <div class="scrh"><div><b>🔎 ${esc(t("sc_title"))}</b><span>${esc(t("sc_sub", { n: SCR.total || ovSyms().length }))}${time ? " · " + time : ""}</span></div></div>${prog}
    <div class="sck">🔥 ${esc(t("sc_hot"))}</div>
    <div class="schotrow">${cards || `<p class="scnote">${esc(SCR.busy ? t("sc_load") : t("sc_calm"))}</p>`}</div>
    <div class="scf">${SC_FILTERS.map(([f, k]) => `<button type="button" data-scf="${f}" class="${SCR.f === f ? "on" : ""}">${esc(t(k))}</button>`).join("")}</div>
    <div class="scgrid schead">${hd("ch", "sc_c_coin")}${hd("f", "sc_c_fund")}${hd("oi", "sc_c_oi")}${hd("rv", "sc_c_vol")}${hd("L", "sc_c_crowd")}</div>
    ${list.map((r) => `<div class="scgrid scrow${r.score >= 1 ? " hot" : ""}" data-sym="${esc(r.sym)}">
      <span class="scn">${badge(r.sym, r.coin)}<span><b>${esc(r.coin)}</b><em class="${r.ch >= 0 ? "u" : "d"}">${r.ch == null ? "—" : sg(r.ch)}</em></span></span>
      ${r.f == null ? "<span>—</span>" : scCell((r.f >= 0 ? "+" : "−") + Math.abs(r.f).toFixed(3), Math.abs(r.f) / 0.04, r.f >= 0 ? 345 : 190)}
      ${r.oi24 == null ? "<span>—</span>" : scCell(sg(r.oi24, 0), Math.abs(r.oi24) / 18, r.oi24 >= 0 ? 275 : 230)}
      ${r.rv == null ? "<span>—</span>" : scCell("×" + r.rv.toFixed(1), (r.rv - 1) / 2.5, 38)}
      ${r.L == null ? "<span>—</span>" : `<span class="sccrowd"><i style="width:${r.L.toFixed(0)}%"></i><b>${r.L.toFixed(0)}%</b></span>`}
    </div>`).join("")}
    <p class="scnote">${esc(t("sc_note"))}</p></div>`;
}
document.addEventListener("click", (e) => {
  const m = e.target.closest("[data-mv]");
  if (m) { S.mView = m.dataset.mv; storeSet("meller_mview", S.mView); renderMarket(); fitAll(); return; }
  const f = e.target.closest("[data-scf]"); if (f) { SCR.f = f.dataset.scf; renderScreener(); return; }
  const s = e.target.closest("[data-scs]"); if (s) { SCR.sort = s.dataset.scs; storeSet("meller_scr_sort", SCR.sort); renderScreener(); return; }
  const r = e.target.closest("#scr [data-sym]"); if (r) openCoin(r.dataset.sym);
});

/* ---------- Fear & Greed (alternative.me, CORS open, no key) ---------- */

const FNG_URL = "https://api.alternative.me/fng/?limit=30";

async function loadFng() {
  try {
    const r = await fetch(FNG_URL, { cache: "no-store" });
    if (!r.ok) return;
    const j = await r.json();
    const rows = (j.data || []).map((d) => ({ v: +d.value, c: String(d.value_classification || "").toLowerCase(), ts: +d.timestamp }))
      .filter((d) => d.v >= 0 && d.v <= 100 && d.ts > 0)
      .sort((a, b) => b.ts - a.ts);                            // newest first
    if (rows.length) S.fng = rows;
  } catch (e) { /* blocked or offline: the card stays hidden (or shows the last values) */ }
}

/** The alternative.me bands when the API gives no class: 0-24, 25-46, 47-54, 55-75, 76-100. */
/** The five zones of the dial: 0-24, 25-44, 45-55, 56-75, 76-100 (the label follows the value, as the dial does). */
const FNG_ZONES = [
  { from: 0, to: 25, key: "fng_ef", color: "#ff5a6a" },
  { from: 25, to: 45, key: "fng_f", color: "#ff8f4d" },
  { from: 45, to: 56, key: "fng_n", color: "#f4d04a" },
  { from: 56, to: 76, key: "fng_g", color: "#9ddb5f" },
  { from: 76, to: 101, key: "fng_eg", color: "#22d38a" },
];
const fngZone = (v) => FNG_ZONES.find((z) => v < z.to) || FNG_ZONES[4];
const fngLabel = (d) => t(fngZone(d.v).key);
const FNG_INK_LIGHT = { fng_ef: "#d42a43", fng_f: "#cc5414", fng_n: "#9a7200", fng_g: "#4a8a1c", fng_eg: "#0a8754" };
const fngColor = (v) => (S.theme === "dark" ? fngZone(v).color : FNG_INK_LIGHT[fngZone(v).key]);   // text: readable on the card

const fngStops = () => FNG_ZONES.map((z) => `<stop offset="${Math.min(1, (z.from + z.to) / 200).toFixed(3)}" stop-color="${fngColor(z.from)}"/>`).join("");

/** Half-circle dial: five coloured zones with their names, a needle at the value (rotated by animateNeedle). */
function fngDial(v) {
  const cx = 160, cy = 140, R = 100, r = 74;
  const P = (rad, val) => { const a = Math.PI * (1 - val / 100); return [cx + rad * Math.cos(a), cy - rad * Math.sin(a)]; };
  const f = (n) => n.toFixed(2);
  const here = fngZone(v);
  const zones = FNG_ZONES.map((z) => {
    const v0 = z.from ? z.from + 0.5 : 0, v1 = z.to > 100 ? 100 : z.to - 0.5;           // a small gap between zones
    const [a, b] = [P(R, v0), P(R, v1)], [c, d] = [P(r, v1), P(r, v0)];
    const on = z === here;
    const mid = (z.from + Math.min(100, z.to - 1)) / 2, [lx, ly] = P(R + 12, mid);
    const words = t(z.key).split(" "), anchor = lx < cx - 20 ? "end" : lx > cx + 20 ? "start" : "middle";
    const y0 = ly - (words.length - 1) * 6.5 + (anchor === "middle" ? -2 : 3.5);
    const label = words.map((w, i) => `<tspan x="${f(lx)}" y="${f(y0 + i * 13)}">${esc(w)}</tspan>`).join("");
    return `<path d="M${f(a[0])} ${f(a[1])} A${R} ${R} 0 0 1 ${f(b[0])} ${f(b[1])} L${f(c[0])} ${f(c[1])} A${r} ${r} 0 0 0 ${f(d[0])} ${f(d[1])}Z"
        fill="${z.color}" fill-opacity="${on ? 1 : PAL().zoneFillOff}"/>
      <text text-anchor="${anchor}" font-size="11.5" font-weight="${on ? 800 : 600}" fill="${on ? fngColor(z.from) : PAL().muted}">${label}</text>`;
  }).join("");
  const ticks = [0, 25, 45, 56, 76, 100].map((x) => { const [a, b] = [P(r - 3, x), P(r - 8, x)];
    return `<line x1="${f(a[0])}" y1="${f(a[1])}" x2="${f(b[0])}" y2="${f(b[1])}" stroke="rgba(${PAL().fg},0.25)" stroke-width="1.2"/>`; }).join("");
  return `<svg viewBox="0 0 320 152" role="img" aria-hidden="true" font-family="Manrope, system-ui, sans-serif">
    ${zones}${ticks}
    <g id="fng-needle" transform="rotate(0 ${cx} ${cy})">
      <path d="M${cx - 92} ${cy} L${cx} ${cy - 5.5} L${cx + 14} ${cy} L${cx} ${cy + 5.5}Z" fill="${PAL().text}"/>
    </g>
    <circle cx="${cx}" cy="${cy}" r="9" fill="${PAL().text}"/><circle cx="${cx}" cy="${cy}" r="4.5" fill="${here.color}"/>
  </svg>`;
}

/** Swing the needle from 0 to the value (once per page load), or set it straight away under reduced motion. */
function animateNeedle(v) {
  const g = document.getElementById("fng-needle");
  if (!g) return;
  const set = (x) => g.setAttribute("transform", `rotate(${(1.8 * x).toFixed(2)} 160 140)`);
  if (S.fngSwung || reducedMotion()) { set(v); S.fngSwung = true; return; }
  S.fngSwung = true;
  const t0 = performance.now(), dur = 1300;
  const ease = (p) => { const c = 1.5; return 1 + (c + 1) * Math.pow(p - 1, 3) + c * Math.pow(p - 1, 2); };   // overshoot, settle
  const tick = (now) => {
    if (!g.isConnected) return;
    const p = Math.min(1, (now - t0) / dur);
    set(Math.max(0, Math.min(100, v * ease(p))));
    if (p < 1) requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}

function fngSpark(rows) {
  const pts = rows.slice().reverse(), n = pts.length;
  const xy = pts.map((d, i) => [n > 1 ? (300 * i) / (n - 1) : 150, 32 - (30 * d.v) / 100]);
  const line = xy.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(" ");
  return `<svg class="fng-spark" viewBox="0 0 300 34" preserveAspectRatio="none" aria-hidden="true">
    <defs><linearGradient id="fngS" x1="0" y1="32" x2="0" y2="2" gradientUnits="userSpaceOnUse">${fngStops()}</linearGradient></defs>
    <polyline points="${line}" fill="none" stroke="url(#fngS)" stroke-width="2" vector-effect="non-scaling-stroke" stroke-linejoin="round"/>
  </svg>`;
}

function fngChart(rows) {
  const pts = rows.slice().reverse(), n = pts.length;
  const L = 24, R = 312, T = 8, Bm = 128;
  const X = (i) => (n > 1 ? L + ((R - L) * i) / (n - 1) : (L + R) / 2), Y = (v) => Bm - ((Bm - T) * v) / 100;
  const day = (ts) => new Date(ts * 1000).toLocaleDateString(S.lang === "ru" ? "ru-RU" : "en-US", { day: "numeric", month: "short", timeZone: "UTC" });
  const grid = [0, 25, 50, 75, 100].map((v) => `<line x1="${L}" x2="${R}" y1="${Y(v)}" y2="${Y(v)}" stroke="rgba(${PAL().fg},0.08)"/>
    <text x="${L - 6}" y="${Y(v) + 3.5}" text-anchor="end" font-size="10" fill="${PAL().muted}">${v}</text>`).join("");
  const line = pts.map((d, i) => `${X(i).toFixed(1)},${Y(d.v).toFixed(1)}`).join(" ");
  const dots = pts.map((d, i) => `<circle cx="${X(i).toFixed(1)}" cy="${Y(d.v).toFixed(1)}" r="${i === n - 1 ? 4.5 : 2.2}" fill="${fngColor(d.v)}"/>`).join("");
  const ticks = [0, Math.floor((n - 1) / 2), n - 1].filter((v, i, a) => a.indexOf(v) === i)
    .map((i, k, a) => `<text x="${X(i).toFixed(1)}" y="146" font-size="10" fill="${PAL().muted}" text-anchor="${k === 0 && a.length > 1 ? "start" : k === a.length - 1 && a.length > 1 ? "end" : "middle"}">${esc(day(pts[i].ts))}</text>`).join("");
  const last = pts[n - 1];
  return `<div class="fng-full"><p class="cap">${esc(t("fng_30"))}</p>
    <svg viewBox="0 0 320 150" role="img" aria-label="${esc(t("fng_30"))}" font-family="Manrope, system-ui, sans-serif">
    <defs><linearGradient id="fngL" x1="0" y1="${Bm}" x2="0" y2="${T}" gradientUnits="userSpaceOnUse">${fngStops()}</linearGradient></defs>
    ${grid}<polyline points="${line}" fill="none" stroke="url(#fngL)" stroke-width="2.2" stroke-linejoin="round"/>${dots}
    <text x="${Math.min(R, X(n - 1)).toFixed(1)}" y="${(Y(last.v) - 9).toFixed(1)}" text-anchor="end" font-size="12" font-weight="800" fill="${fngColor(last.v)}">${last.v}</text>
    ${ticks}</svg></div>`;
}

function renderFng() {
  const card = $("fng"), rows = S.fng;
  card.hidden = $("fng-attr").hidden = !rows;
  if (!rows) return;
  const now = rows[0], yd = rows[1], wk = rows[7];
  const key = [S.lang, rows.length, now.ts, now.v, yd && yd.v, wk && wk.v, !!S.fngOpen].join("|");
  if (key === S.fngKey) return;                               // unchanged: keep the DOM (and a running needle swing)
  S.fngKey = key;
  const kv = (k, d) => (d ? `<div class="fng-kv"><span class="k">${esc(t(k))}</span>
    <span class="v"><i style="background:${fngColor(d.v)}"></i>${d.v}</span><span class="c">${esc(fngLabel(d))}</span></div>` : "");
  card.setAttribute("aria-expanded", String(!!S.fngOpen));
  card.setAttribute("aria-label", `${t("fng_title")}: ${now.v}, ${fngLabel(now)}`);
  card.innerHTML = `<div class="fng-top"><span class="fng-title">${esc(t("fng_title"))}</span><span class="fng-chev">▼</span></div>
    <div class="fng-dial">${fngDial(now.v)}</div>
    <div class="fng-read"><div class="fng-val" style="color:${fngColor(now.v)}">${now.v}</div>
      <div class="fng-label" style="color:${fngColor(now.v)}">${esc(fngLabel(now))}</div></div>
    <div class="fng-hist">${kv("fng_yday", yd)}${kv("fng_week", wk)}</div>
    ${S.fngOpen ? fngChart(rows) : fngSpark(rows)}`;
  animateNeedle(now.v);
}


/* ---------- Overview: Fear & Greed, heatmap (treemap of the 75 coins), bubbles button ---------- */

const H = { w: 0, h: 0, rects: {} };

/* ---------- liquidation levels (coin page) and macro calendar (overview), added 29.11.2026 ---------- */
const LIQ_LEVS = [100, 50, 25, 20, 10, 5];

function renderLiq(sym) {
  const p = price(sym);
  if (!(p > 0)) { $("liq").innerHTML = ""; return; }
  S.liqSide = S.liqSide || "long";
  $("liq-title").textContent = t("liq_title");
  $("liq-side").innerHTML = ["long", "short"].map((k) =>
    `<button type="button" data-side="${k}" class="${S.liqSide === k ? "on" : ""}">${esc(t("liq_" + k))}</button>`).join("");
  const x = activeSetup(sym), dir = S.liqSide === "long" ? -1 : 1;
  const rows = LIQ_LEVS.map((lev) => {
    const lp = p * (1 + dir / lev);
    const hitStop = x && x.side === S.liqSide && (dir < 0 ? lp > x.stop : lp < x.stop);
    return `<div class="liq-row${hitStop ? " warn" : ""}"><span class="liq-lev-x">x${lev}</span>
      <span class="liq-bar"><i style="width:${Math.min(100, 100 / lev * 5)}%" class="${dir < 0 ? "down" : "up"}"></i></span>
      ${N(fmt(lp))}<span class="liq-d ${dir < 0 ? "down" : "up"}">${N((dir < 0 ? "−" : "+") + (100 / lev).toFixed(lev >= 50 ? 1 : 0) + "%")}</span></div>`;
  }).join("");
  const stopRow = x && x.side === S.liqSide
    ? `<div class="liq-row stop"><span class="liq-lev-x">${esc(t("liq_stop"))}</span><span class="liq-bar"></span>${N(fmt(x.stop))}
       <span class="liq-d">${N(sgn(100 * (x.stop / p - 1), 2) + "%")}</span></div>` : "";
  $("liq").innerHTML = `<div class="liq-head"><span>${esc(t("liq_lev"))}</span><span></span><span>${esc(t("liq_px"))}</span><span>${esc(t("liq_dist"))}</span></div>${rows}${stopRow}`;
  $("liq-hint").textContent = t("liq_hint");
}

function renderMacro() {
  const ev = S.data && S.data.macro;
  const on = Array.isArray(ev);
  for (const id of ["macro-title", "macro", "macro-attr"]) $(id).hidden = !on;
  if (!on) return;
  $("macro-title").textContent = t("macro_title");
  const now = Date.now(), loc = S.lang === "ru" ? "ru-RU" : "en-GB";
  const day = (ms) => new Date(ms).toLocaleDateString(loc, { weekday: "short", day: "numeric", month: "short" });
  const hm = (ms) => new Date(ms).toLocaleTimeString(loc, { hour: "2-digit", minute: "2-digit" });
  let html = "", last = "";
  const left = ev.filter((e) => e.t > now - 3 * 3600e3);
  for (const e of left) {
    const d = day(e.t);
    if (d !== last) { html += `<div class="mac-day">${esc(d)}</div>`; last = d; }
    const done = e.t <= now;
    const extra = [e.forecast && `${t("macro_fc")} ${e.forecast}`, e.previous && `${t("macro_prev")} ${e.previous}`].filter(Boolean).join(" · ");
    html += `<div class="mac-row${done ? " done" : ""}"><span class="mac-t">${N(hm(e.t))}</span>
      <i class="mac-dot ${done ? "ok" : e.impact}" title="${esc(done ? t("macro_done") : t(e.impact === "high" ? "macro_high" : "macro_med"))}"></i>
      <span class="mac-ccy">${esc(e.ccy)}</span><span class="mac-name">${esc(e.title)}${extra ? `<small>${esc(extra)}</small>` : ""}</span></div>`;
  }
  $("macro").innerHTML = `<div class="mac-legend"><span><i class="mac-dot high"></i>${esc(t("macro_high"))}</span>
    <span><i class="mac-dot medium"></i>${esc(t("macro_med"))}</span><span><i class="mac-dot ok"></i>${esc(t("macro_done"))}</span></div>`
    + (html || `<p class="hint">${esc(t("macro_none"))}</p>`);
}

const DONATE_ADDR = "TUVMJrHqoRPhxsWyoeByL1HQF8RpZr3bs3";   // USDT, TRON (TRC20); checked against the QR code
function renderDonate() {
  const box = $("donate"); if (!box) return;
  box.innerHTML = `<div class="dnh">☕ ${esc(t("dn_title"))}</div><p class="dnp">${esc(t("dn_text"))}</p>
    <div class="dnrow"><img src="donate-qr.png?v=1" alt="QR" width="132" height="132"><div class="dnr">
      <span class="dnnet">USDT · ${esc(t("dn_net"))}</span><code class="dnaddr">${DONATE_ADDR}</code>
      <button type="button" class="dncopy" id="dn-copy">📋 ${esc(t("dn_copy"))}</button></div></div>
    <p class="dnwarn">⚠️ ${esc(t("dn_warn"))}</p>`;
}
document.addEventListener("click", async (e) => {
  if (e.target.closest("#foot-don")) { e.preventDefault(); show("overview"); setTimeout(() => $("donate") && $("donate").scrollIntoView({ behavior: "smooth", block: "center" }), 300); return; }
  const b = e.target.closest("#dn-copy"); if (!b) return;
  let ok = false;
  try { await navigator.clipboard.writeText(DONATE_ADDR); ok = true; } catch (err) {
    const r = document.createRange(), sel = getSelection(), c = document.querySelector(".dnaddr"); r.selectNodeContents(c); sel.removeAllRanges(); sel.addRange(r);
    try { ok = document.execCommand("copy"); } catch (err2) { ok = false; } }
  b.textContent = ok ? "✅ " + t("dn_copied") : t("dn_manual");
  track("donate_copy");
  setTimeout(() => { b.textContent = "📋 " + t("dn_copy"); }, 2500);
});

function renderOverview() {
  renderDonate();
  if (!B.open) openBubbles(false);
  $("gy-link").textContent = t("gy_link"); $("gy-link").href = "graveyard.html?lang=" + S.lang;
  renderFng();
  renderMacro();
  renderHeat();
}

/** Squarified treemap: items [{a}] sorted by area (desc), laid out in the rectangle x, y, w, h. */
function squarify(items, x, y, w, h) {
  const out = [];
  const worst = (sum, min, max, side) => Math.max((side * side * max) / (sum * sum), (sum * sum) / (side * side * min));
  let i = 0;
  while (i < items.length && w > 0.5 && h > 0.5) {
    const side = Math.min(w, h);
    let j = i + 1, sum = items[i].a, max = items[i].a, min = items[i].a, best = worst(sum, min, max, side);
    while (j < items.length) {
      const a = items[j].a, s2 = sum + a, w2 = worst(s2, Math.min(min, a), Math.max(max, a), side);
      if (w2 > best) break;
      sum = s2; min = Math.min(min, a); max = Math.max(max, a); best = w2; j++;
    }
    const thick = sum / side;
    let off = 0;
    for (let k = i; k < j; k++) {
      const len = items[k].a / thick;
      out.push(w >= h ? { it: items[k], x, y: y + off, w: thick, h: len } : { it: items[k], x: x + off, y, w: len, h: thick });
      off += len;
    }
    if (w >= h) { x += thick; w -= thick; } else { y += thick; h -= thick; }
    i = j;
  }
  return out;
}

/** Tile colour: from the card colour towards green / red, stronger for bigger moves (full at the period's scale). */
function heatColor(ch) {
  if (ch == null) return "rgb(42,47,60)";
  const k = Math.pow(Math.min(1, Math.abs(ch) / PERIOD_SCALE[B.period]), 0.75);
  const [lo, hi] = ch >= 0 ? [[22, 64, 48], [18, 196, 110]] : [[78, 28, 38], [232, 48, 72]];
  return "rgb(" + lo.map((v, i) => Math.round(v + (hi[i] - v) * k)).join(",") + ")";
}

const pctText = (ch) => (ch == null ? "—" : (ch >= 0 ? "+" : "−") + Math.abs(ch).toFixed(Math.abs(ch) < 10 ? 2 : 1) + "%");

/** Lay out the 75 tiles (area = 24h quote volume) and draw them. */
function renderHeat() {
  if (!S.data) return;
  const box = $("heat");
  const pl = { "1h": "1H", "24h": "24H", "7d": "7D" }[B.period];
  const waiting = B.period !== "24h" && !Object.keys(B.base[B.period]).length;
  $("heat-hint").textContent = waiting ? t("heat_loading", { p: pl }) : t("heat_hint", { p: pl });
  document.querySelectorAll(".period-seg button").forEach((x) => x.classList.toggle("on", x.dataset.p === B.period));
  if (B.period !== "24h") loadPeriod(B.period);
  const w = box.clientWidth;
  if (!w) return;
  const h = Math.round(Math.min(560, Math.max(340, w * 1.25)));
  box.style.height = h + "px";
  const syms = ovSyms().map((s) => s.symbol);
  const vols = syms.map((s) => (S.live[s] && S.live[s].qv > 0 ? S.live[s].qv : 0));
  const known = vols.filter((v) => v > 0).sort((a, b) => a - b);
  const med = known.length ? known[known.length >> 1] : 1;
  const items = syms.map((s, i) => ({ sym: s, v: vols[i] > 0 ? vols[i] : med }));
  const total = items.reduce((a, x) => a + x.v, 0);
  // inner size: the box has a 1px border
  const iw = w - 2, ih = h - 2;
  items.forEach((x) => { x.a = (x.v / total) * iw * ih; });
  items.sort((a, b) => b.a - a.a);
  H.w = w; H.h = h; H.rects = {};
  box.innerHTML = squarify(items, 0, 0, iw, ih).map((r) => {
    const sym = r.it.sym;
    H.rects[sym] = r;
    return `<div class="ht" role="listitem" data-sym="${esc(sym)}" style="left:${(r.x + 1.5).toFixed(2)}px;top:${(r.y + 1.5).toFixed(2)}px;width:${Math.max(1, r.w - 3).toFixed(2)}px;height:${Math.max(1, r.h - 3).toFixed(2)}px"></div>`;
  }).join("");
  for (const sym of syms) heatTile(sym);
}

/** Colour and text of one tile (called on every live price change of that coin). */
function heatTile(sym) {
  const r = H.rects[sym];
  if (!r) return;
  const el = $("heat").querySelector(`.ht[data-sym="${sym}"]`);
  if (!el) return;
  const coin = S.bySym[sym].coin, ch = bubbleChange(sym);
  const col = heatColor(ch);
  if (el.dataset.col !== col) { el.dataset.col = col; el.style.background = `linear-gradient(165deg, rgba(255,255,255,0.16) 0%, rgba(255,255,255,0) 42%, rgba(0,0,0,0.18) 100%), ${col}`; }
  el.style.color = "#ffffff";
  const pct = pctText(ch);
  el.setAttribute("aria-label", `${coin} ${pct}`);
  const w = r.w - 3, h = r.h - 3;
  const fs = Math.min(30, (w - 8) / (coin.length * 0.66), h * 0.3);
  if (fs < 8 || h < 13) { if (el.innerHTML) el.innerHTML = ""; return; }
  const ps = Math.max(8, Math.min(fs * 0.72, (w - 8) / (pct.length * 0.6)));
  const both = h >= fs * 1.15 + ps * 1.25 + 4 && ps >= 8 && (w - 8) >= pct.length * 0.6 * 8;
  const tk = ticker(sym), is = Math.min(44, w * 0.34, h * 0.3);
  const logo = ICONS.has(tk) && both && is >= 18 && h >= fs * 1.15 + ps * 1.25 + is + 10;
  const html = `${logo ? `<img src="icons/${tk}.svg" alt="" style="width:${is.toFixed(0)}px;height:${is.toFixed(0)}px">` : ""}<b style="font-size:${fs.toFixed(1)}px">${esc(coin)}</b>${both ? `<span style="font-size:${ps.toFixed(1)}px">${pct}</span>` : ""}`;
  if (el.innerHTML !== html) el.innerHTML = html;
}

/* ---------- bubbles: one circle per coin, size = 24h quote volume, colour = change over the chosen period ---------- */

const B = {
  open: false,
  period: ["1h", "24h", "7d"].includes(storeGet("meller_bubble_period")) ? storeGet("meller_bubble_period") : "24h",
  nodes: [], bySym: {}, raf: 0, w: 0, h: 0, dpr: 1, last: 0, lastRadii: 0,
  base: { "1h": {}, "7d": {} }, at: { "1h": 0, "7d": 0 }, loading: { "1h": false, "7d": false },
  still: false,
};
const PERIOD_SCALE = { "1h": 3, "24h": 10, "7d": 25 };        // |change| at which the colour is at full strength
const reducedMotion = () => !!(window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches);
const bubblesOn = () => !!S.data && S.tab === "overview" && B.open && !document.hidden;

function openBubbles(full = false) {
  if (!S.data) return;
  const bv = $("bubble-view");
  if (bv.parentNode !== $("tab-overview")) $("tab-overview").prepend(bv);     // bubbles live at the top of Overview
  B.open = true; B.full = !!full;
  bv.hidden = false;
  bv.classList.toggle("inline", !B.full);
  document.body.classList.toggle("noscroll", B.full);
  $("bubble-close").textContent = B.full ? "×" : "⤢";
  syncView();
  requestAnimationFrame(() => { if (B.open) startBubbles(true); });
}

/** × in full screen goes back to the inline view; leaving Overview stops them. */
function closeBubbles(stop = true) {
  if (!B.open) return;
  if (!stop && B.full) { openBubbles(false); return; }
  B.open = false; B.full = false;
  stopBubbles();
  $("bubble-view").hidden = true;
  document.body.classList.remove("noscroll");
}

function syncView() {
  const bub = B.open;
  $("bubble-close").setAttribute("aria-label", t("close"));
  document.querySelectorAll(".period-seg button").forEach((b) => b.classList.toggle("on", b.dataset.p === B.period));
  const pl = { "1h": "1H", "24h": "24H", "7d": "7D" }[B.period];
  const waiting = B.period !== "24h" && !Object.keys(B.base[B.period]).length;
  $("bubble-hint").innerHTML = waiting ? esc(t("bubble_loading", { p: pl }))
    : t("bubble_hint", { p: pl, n: S.data ? S.data.rules.near_pct : 3 });
  $("bubbles").setAttribute("aria-label", t("bubble_aria"));
  if (bub && bubblesOn()) startBubbles(); else stopBubbles();
}

/** Price change of a coin over the chosen period (null: no data). 1H and 7D compare the live price with a kline close. */
function bubbleChange(sym) {
  if (B.period === "24h") return change(sym);
  const base = B.base[B.period][sym];
  return base > 0 ? 100 * (price(sym) / base - 1) : null;
}

/** 1H / 7D: the close 60 one-minute candles / 168 hourly candles ago for every coin, at most once a minute. */
async function loadPeriod(p) {
  if (p === "24h" || B.loading[p] || Date.now() - B.at[p] < 60 * 1000) return;
  B.loading[p] = true;
  B.at[p] = Date.now();
  const host = S.host || "https://data-api.binance.vision";
  const [iv, lim] = p === "1h" ? ["1m", 61] : ["1h", 169];
  const out = {};
  if (p === "7d") {                                            // coins without Binance spot: daily closes from data.json
    for (const s of ovSyms()) {
      const c = s.closes || [];
      if (c.length >= 7) out[s.symbol] = c[c.length - 7];
    }
  }
  const queue = S.liveOk ? ovSyms().map((s) => s.symbol).filter(hasSpot) : [];
  const worker = async () => {
    while (queue.length) {
      const sym = queue.shift();
      try {
        const r = await fetch(`${host}/api/v3/klines?symbol=${sym}&interval=${iv}&limit=${lim}`);
        if (!r.ok) continue;
        const k = await r.json();
        if (k.length >= lim - 1) out[sym] = +k[0][4];
      } catch (e) { /* this coin stays grey until the next refresh */ }
    }
  };
  await Promise.all(Array.from({ length: 6 }, worker));
  B.base[p] = Object.assign(B.base[p], out);
  B.loading[p] = false;
  if (B.open) { syncView(); if (B.still) drawBubbles(); }
  if (S.tab === "overview") renderHeat();
}

/** Box size: whatever the full-screen overlay leaves under its header (CSS flex). */
function sizeBubbles() {
  const box = $("bubble-box"), cv = $("bubbles");
  const w = Math.round(box.clientWidth);
  const h = Math.max(200, Math.round(box.clientHeight));
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  if (w === B.w && h === B.h && dpr === B.dpr) return false;
  const sx = B.w ? w / B.w : 1, sy = B.h ? h / B.h : 1;
  for (const n of B.nodes) { n.x *= sx; n.y *= sy; }
  B.w = w; B.h = h; B.dpr = dpr;
  cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr);
  return true;
}

/** Radius ∝ √(24h quote volume), scaled so the bubbles cover about half the box, within a min and max size. */
function targetRadii() {
  const syms = ovSyms().map((s) => s.symbol);
  const root = syms.map((s) => { const ch = bubbleChange(s); return Math.sqrt(0.25 + Math.abs(ch == null ? 0 : ch)); });  // size = how much it moved
  const side = Math.min(B.w, B.h);
  // the minimum shrinks on short screens so the smallest bubbles cover at most ~28% of the box and sizes still differ
  const rmin = Math.max(11, Math.min(Math.max(15, 0.045 * side), Math.sqrt(0.28 * B.w * B.h / (Math.PI * syms.length))));
  const rmax = Math.max(rmin, 0.2 * side);
  const area = (k) => root.reduce((a, q) => a + Math.PI * Math.min(rmax, Math.max(rmin, k * q)) ** 2, 0);
  const goal = 0.62 * B.w * B.h;
  let lo = 0, hi = 1;
  while (area(hi) < goal && hi < 1e9) hi *= 2;
  for (let i = 0; i < 40; i++) { const m = (lo + hi) / 2; if (area(m) < goal) lo = m; else hi = m; }
  syms.forEach((s, i) => {
    let n = B.bySym[s];
    if (!n) {
      n = B.bySym[s] = { sym: s, coin: S.bySym[s].coin, x: B.w * (0.1 + 0.8 * Math.random()), y: B.h * (0.1 + 0.8 * Math.random()),
        vx: 0, vy: 0, r: rmin };
      B.nodes.push(n);
    }
    n.tr = Math.min(rmax, Math.max(rmin, lo * root[i]));
  });
  B.lastRadii = Date.now();
}

/** One physics step (dt in 60 Hz frames): drift, push overlapping bubbles apart, stay inside the box. */
function stepBubbles(dt, drift) {
  const ns = B.nodes, cx = B.w / 2, cy = B.h / 2;
  for (const n of ns) {
    n.r += (n.tr - n.r) * Math.min(1, 0.08 * dt);
    if (drift) { n.vx += (Math.random() - 0.5) * 0.03 * dt; n.vy += (Math.random() - 0.5) * 0.03 * dt; }
    n.vx += (cx - n.x) * 0.00002 * dt; n.vy += (cy - n.y) * 0.00002 * dt;
  }
  for (let i = 0; i < ns.length; i++) {
    const a = ns[i];
    for (let j = i + 1; j < ns.length; j++) {
      const b = ns[j];
      let dx = b.x - a.x, dy = b.y - a.y;
      const min = a.r + b.r + 2;
      if (Math.abs(dx) >= min || Math.abs(dy) >= min) continue;
      let d = Math.hypot(dx, dy);
      if (d >= min) continue;
      if (d < 0.01) { dx = Math.random() - 0.5; dy = Math.random() - 0.5; d = Math.hypot(dx, dy); }
      const push = (min - d) / d * 0.5, wa = b.r / (a.r + b.r), wb = a.r / (a.r + b.r);   // the smaller one moves more
      a.x -= dx * push * wa; a.y -= dy * push * wa;
      b.x += dx * push * wb; b.y += dy * push * wb;
      a.vx -= dx / d * 0.02 * wa; a.vy -= dy / d * 0.02 * wa;
      b.vx += dx / d * 0.02 * wb; b.vy += dy / d * 0.02 * wb;
    }
  }
  const damp = Math.pow(0.94, dt);
  for (const n of ns) {
    n.vx *= damp; n.vy *= damp;
    const v = Math.hypot(n.vx, n.vy);
    if (v > 0.5) { n.vx *= 0.5 / v; n.vy *= 0.5 / v; }
    n.x += n.vx * dt; n.y += n.vy * dt;
    const r = Math.min(n.r, B.w / 2, B.h / 2);
    if (n.x < r) { n.x = r; n.vx = Math.abs(n.vx); } else if (n.x > B.w - r) { n.x = B.w - r; n.vx = -Math.abs(n.vx); }
    if (n.y < r) { n.y = r; n.vy = Math.abs(n.vy); } else if (n.y > B.h - r) { n.y = B.h - r; n.vy = -Math.abs(n.vy); }
  }
}

/* coin logos for the canvas bubbles (icons/*.svg), loaded once */
const BI = { img: {}, ver: 0 };
function bubbleIcon(sym) {
  const tk = ticker(sym);
  if (!ICONS.has(tk)) return null;
  let im = BI.img[tk];
  if (!im) { im = BI.img[tk] = new Image(); im.onload = () => { BI.ver++; }; im.src = `icons/${tk}.svg`; }
  return im.complete && im.naturalWidth ? im : null;
}
const rgbaA = (c, a) => `rgba(${c[0]},${c[1]},${c[2]},${a.toFixed(3)})`;
/** One bubble drawn once into its own small canvas (glass sphere, glowing rim, logo, ticker, %); redrawn only when
 *  its size, colour step, % text, logo or ring change, so the 60 fps loop only copies pictures. */
function bubbleSprite(n, r, ch, a, gold) {
  const pad = 12, dpr = B.dpr, d = (r + pad) * 2, oc = document.createElement("canvas");
  oc.width = oc.height = Math.ceil(d * dpr);
  const c = oc.getContext("2d"); c.scale(dpr, dpr);
  const cx = r + pad, cy = r + pad;
  const col = ch == null ? [120, 128, 145] : ch >= 0 ? [40, 210, 40] : [225, 60, 60];
  const k = 0.5 + 0.5 * a;
  c.beginPath(); c.arc(cx, cy, r, 0, 2 * Math.PI);
  if (a > 0.5) { c.shadowColor = rgbaA(col, 0.6 * a); c.shadowBlur = 6 + 10 * a; }
  c.fillStyle = "#111"; c.fill(); c.shadowBlur = 0;
  const g = c.createRadialGradient(cx, cy, r * 0.05, cx, cy, r);
  g.addColorStop(0, rgbaA(col, 0.06 + 0.06 * k)); g.addColorStop(0.5, rgbaA(col, 0.14 + 0.12 * k));
  g.addColorStop(0.78, rgbaA(col, 0.36 + 0.3 * k)); g.addColorStop(0.93, rgbaA(col, 0.75 + 0.25 * k)); g.addColorStop(1, rgbaA(col, 1));
  c.fillStyle = g; c.fill();
  if (gold) { c.beginPath(); c.arc(cx, cy, r + 4, 0, 2 * Math.PI); c.lineWidth = 2; c.setLineDash([5, 4]); c.strokeStyle = "#f5b942"; c.stroke(); c.setLineDash([]); }
  c.textAlign = "center"; c.textBaseline = "middle"; c.fillStyle = "#fff";
  c.shadowBlur = 0;
  const pct = ch == null ? "" : (ch >= 0 ? "+" : "−") + Math.abs(ch).toFixed(Math.abs(ch) < 10 ? 1 : 0) + "%";
  const fit = (txt, fs, wt, maxW) => { c.font = `${wt} ${fs}px Manrope, system-ui, sans-serif`; const w = c.measureText(txt).width; if (w > maxW) { fs *= maxW / w; c.font = `${wt} ${fs}px Manrope, system-ui, sans-serif`; } return fs; };
  const im = r >= 20 ? bubbleIcon(n.sym) : null;
  if (r >= 20) {
    const is = r * 0.38, iy = cy - r * 0.44;
    if (im) c.drawImage(im, cx - is / 2, iy - is / 2, is, is);
    else { c.beginPath(); c.arc(cx, iy, is / 2, 0, 2 * Math.PI); c.fillStyle = rgbaA(col, 0.9); c.fill();
      c.fillStyle = "#fff"; fit(n.coin[0], is * 0.6, 900, is); c.fillText(n.coin[0], cx, iy + 1); }
    c.fillStyle = "#fff"; fit(n.coin, r * 0.44, 800, r * 1.62); c.fillText(n.coin, cx, cy + r * 0.06);
    if (pct) { c.fillStyle = "#fff"; fit(pct, r * 0.3, 600, r * 1.4); c.fillText(pct, cx, cy + r * 0.48); }
  } else if (r >= 11) {
    fit(n.coin, r * 0.5, 900, r * 1.6); c.fillText(n.coin, cx, cy - (pct && r >= 15 ? r * 0.2 : 0));
    if (pct && r >= 15) { fit(pct, r * 0.36, 800, r * 1.6); c.fillText(pct, cx, cy + r * 0.38); }
  }
  return { cv: oc, pad, key: "", im: !!im };
}

function drawBubbles() {
  const cv = $("bubbles"), ctx = cv.getContext("2d");
  ctx.setTransform(B.dpr, 0, 0, B.dpr, 0, 0);
  ctx.clearRect(0, 0, B.w, B.h);
  const scale = PERIOD_SCALE[B.period], near = S.data.rules.near_pct;
  for (const n of B.nodes) {
    const ch = bubbleChange(n.sym);
    const a = ch == null ? 0 : Math.min(1, Math.abs(ch) / scale);
    const r = Math.max(4, Math.round(n.r)), gold = dist(n.sym) <= near;
    const key = `${r}|${ch == null ? "n" : ch >= 0 ? "u" : "d"}${Math.round(a * 8)}|${ch == null ? "" : ch.toFixed(Math.abs(ch) < 10 ? 1 : 0)}|${gold}|${BI.ver}|${B.dpr}`;
    if (!n.spr || n.spr.key !== key) { n.spr = bubbleSprite(n, r, ch, a, gold); n.spr.key = key; }
    const half = r + n.spr.pad;
    ctx.drawImage(n.spr.cv, n.x - half, n.y - half, half * 2, half * 2);
  }
}

function bubbleFrame(ts) {
  B.raf = 0;
  if (!bubblesOn()) return;
  const dt = B.last ? Math.min(3, (ts - B.last) / (1000 / 60)) : 1;
  B.last = ts;
  if (Date.now() - B.lastRadii > 5000) targetRadii();         // volumes move: re-size every few seconds
  stepBubbles(dt, true);
  drawBubbles();
  B.raf = requestAnimationFrame(bubbleFrame);
}

/** Start (or refresh) the bubbles: size the canvas, set the radii, load the period's data, run or draw once. */
function startBubbles(resized) {
  const changed = sizeBubbles();
  const fresh = !B.nodes.length;
  targetRadii();
  if (fresh || changed || resized) for (let i = 0; i < 120; i++) stepBubbles(1, false);   // settle before the first frame
  loadPeriod(B.period);
  B.still = reducedMotion();
  if (B.still) {
    if (B.raf) { cancelAnimationFrame(B.raf); B.raf = 0; }
    for (let i = 0; i < 60; i++) stepBubbles(1, false);
    for (const n of B.nodes) { n.r = n.tr; n.vx = n.vy = 0; }
    drawBubbles();
    return;
  }
  drawBubbles();
  if (!B.raf) { B.last = 0; B.raf = requestAnimationFrame(bubbleFrame); }
}

function stopBubbles() {
  if (B.raf) cancelAnimationFrame(B.raf);
  B.raf = 0;
}
setInterval(() => {                                          // 1H / 7D bases once a minute; the heatmap re-lays out with new volumes
  if (!S.data || document.hidden || S.tab !== "overview") return;
  loadPeriod(B.period);
  renderHeat();
}, 60 * 1000);

/* ---------- Сигнал ---------- */

function levelsFor(sym) {
  const s = S.bySym[sym], p = posOf(sym), r = S.data.rules;
  if (p) {
    const tp = p.tp.length ? p.tp : [p.entry + r.tp_r[0] * p.risk, p.entry + r.tp_r[1] * p.risk];
    return { open: true, p, entry: p.entry, stop: p.stop, tp1: tp[0], tp2: tp[1] };
  }
  // above the level: the plan if today closes here (entry = the current price); below it: entry at the level
  const above = price(sym) > s.level;
  const entry = above ? price(sym) : s.level, stop = entry - r.stop_atr * s.atr, risk = entry - stop;
  return { open: false, above, entry, stop, tp1: entry + r.tp_r[0] * risk, tp2: entry + r.tp_r[1] * risk };
}

/* ---------- levels: status, projected daily level, plan zones ---------- */

const ruDays = (n) => (n % 10 === 1 && n % 100 !== 11 ? "день" : [2, 3, 4].includes(n % 10) && ![12, 13, 14].includes(n % 100) ? "дня" : "дней");
const nDays = (n) => (S.lang === "ru" ? `${n} ${ruDays(n)}` : `${n} ${n === 1 ? "day" : "days"}`);

/** Status of a coin vs the bot's daily level: far (> 10% below), near (3-10%), at (within 3%), above. */
function levelStatus(sym) {
  const d = dist(sym), near = S.data.rules.near_pct;
  return d <= 0 ? "above" : d <= near ? "at" : d <= 10 ? "near" : "far";
}

/** The 20-day high at the close of each of the next 10 days if no new highs come: from data.json (paper.py), else the
    same rule on the exported daily candles (the oldest days leave the window; today's high so far stays). */
function levelPath(sym) {
  const s = S.bySym[sym];
  if (s.level_path && s.level_path.length) return s.level_path;
  const highs = s.ohlc.map((r) => r[2]), out = [];
  const td = s.today && s.today[0] > s.last_day ? s.today[2] : null;
  const d0 = Date.parse((s.today && s.today[0] > s.last_day ? s.today[0] : s.last_day) + "T00:00:00Z");
  for (let k = 1; k <= 10; k++) {
    const w = highs.slice(highs.length - 20 + k);
    if (td != null) w.push(td);
    if (!w.length) break;
    out.push([new Date(d0 + k * 86400000).toISOString().slice(0, 10), Math.max(...w)]);
  }
  return out;
}

/** Steps down of the projected level: [{ n: days from now, p: level }]. */
function levelSteps(sym) {
  let prev = S.bySym[sym].level;
  const steps = [];
  levelPath(sym).forEach(([, p], k) => { if (p < prev * (1 - 1e-9)) { steps.push({ n: k + 1, p }); prev = p; } });
  return steps;
}

/** "↓ $X in N d" when the daily level drops by more than 10% within 5 days (the first such day). */
function levelDrop(sym) {
  const lvl = S.bySym[sym].level, k = levelPath(sym).slice(0, 5).findIndex(([, p]) => p < 0.9 * lvl);
  return k < 0 ? "" : t("drop_soon", { p: fmt(levelPath(sym)[k][1]), n: k + 1 });
}

function distHtml(sym) {
  const d = dist(sym), st = levelStatus(sym), bc = barClass(d), drop = levelDrop(sym), rv = rvol(sym);
  return `<div class="lbl"><span class="stc ${st}">${esc(t("st_" + st))}</span>${d > 0 ? `<small>${N(d.toFixed(1) + "%")}</small>` : ""}</div>
    <div class="bar ${bc}"><i style="width:${(100 * fill(d)).toFixed(1)}%"></i></div>${drop ? `<div class="ldrop">${esc(drop)}</div>` : ""}` +
    (rv == null ? "" : `<div class="rvol${rv > 1.5 ? " hi" : ""}">${esc(t("rvol", { x: rv.toFixed(1) }))}</div>`);
}

/** Relative volume: the last 24 hours (live Binance ticker, else the watch run's hourly candles) vs the 20-day average. */
function rvol(sym) {
  const s = S.bySym[sym], l = S.live[sym];
  const v = l && l.v > 0 ? l.v : s.vol24;
  return v > 0 && s.vol20 > 0 ? v / s.vol20 : null;
}

/* ---------- intraday signals (1H / 4H, a new strategy, stats still building): written by paper.py's watch run ---------- */

const SU = () => (S.data && S.data.setups) || { open: [], closed: [], stats: null, rules: { tp_r: [1.5, 3], fee_rt: 0.0006 } };
const setupById = (id) => SU().open.find((x) => x.id === id) || SU().closed.find((x) => x.id === id) || null;
const setupPx = (x) => (S.live[x.symbol] ? S.live[x.symbol].price : x.last || x.entry);
const tfLabel = (tf) => tf.toUpperCase();

/** R of a setup at price `px` (open: what it would be closed at now), after the round-trip fee; capped at the stop / TP2. */
function setupR(x, px) {
  const sg = x.side === "long" ? 1 : -1, risk = Math.abs(x.entry - x.stop), R = SU().rules;
  if (x.status !== "open" && x.r != null) return x.r;
  if (x.tp.length === 1) {                                 // wave 3: one target, no breakeven step
    const top = (sg * (x.tp[0] - x.entry)) / risk;          // <= 0: a gap fill past the target, which then is no target
    const mv1 = Math.max(-1, Math.min(top > 0 ? top : Infinity, (sg * (px - x.entry)) / risk));
    return mv1 - (R.fee_rt * x.entry) / risk;
  }
  let mv = Math.min(R.tp_r[1], (sg * (px - x.entry)) / risk);
  mv = Math.max(x.tp1_hit ? 0 : -1, mv);
  return (x.tp1_hit ? 0.5 * R.tp_r[0] + 0.5 * mv : mv) - (R.fee_rt * x.entry) / risk;
}

/** "закроется через 7 ч" for an open signal (its 24-hour market exit), "" if unknown. */
function setupLeft(x) {
  if ((x.status !== "open" && x.status !== "pending") || !x.expires) return "";
  const min = Math.round((Date.parse(x.expires) - Date.now()) / 60000);
  if (min <= 0) return t("su_soon");
  return t(x.status === "pending" ? "su_left_order" : "su_left", { n: min >= 60 ? t("u_h", { n: Math.round(min / 60) }) : t("u_m", { n: min }) });
}

function setupStatus(x) {
  if (x.status === "open") return x.tp1_hit ? t("su_tp1") : t("su_open");
  if (x.type === "friend" && x.status === "time") return t("su_time48");
  return t("su_" + (x.status === "expired" ? "time" : x.status));
}

const sgTime = (iso) => `${iso.slice(8, 10)}.${iso.slice(5, 7)} ${iso.slice(11, 16)} UTC`;
const sgDir = (x) => (x.side === "long" ? 1 : -1);
const sgRisk = (x) => Math.abs(x.entry - x.stop);
/** Status chip key: open, tp1 (open, TP1 hit), tp1_be, tp2, tp, stop, time (24-hour exit; "expired" in old data). */
const sgKey = (x) => (x.status === "open" ? (x.tp1_hit ? "tp1" : "open") : x.status === "expired" ? "time" : x.status);

/** The live part of a signal card: price (or exit), result in R and %, the stop .. TP2 bar. */
function sgLiveHtml(x) {
  const open = x.status === "open", px = open ? setupPx(x) : x.exit != null ? x.exit : x.last;
  const r = setupR(x, px), pct = (100 * r * sgRisk(x)) / x.entry;
  const mv = (sgDir(x) * (px - x.entry)) / sgRisk(x);
  const top = x.tp.length === 1 ? ((v) => (v > 0 ? v : 1))((sgDir(x) * (x.tp[0] - x.entry)) / sgRisk(x)) : SU().rules.tp_r[1];
  const at = Math.max(0, Math.min(1, (mv + 1) / (1 + top)));
  const tp1 = x.tp.length === 1 ? 1 : (1 + SU().rules.tp_r[0]) / (1 + top), e = 1 / (1 + top);
  return `<div class="ln1"><span class="k">${esc(open ? t("sg_now") : t("sg_exit"))}</span>${N(fmt(px))}
      <span class="num rr ${cls(r)}">${sgn(r)}R <small>${sgn(pct)}%</small></span></div>
    <div class="sgbar" aria-hidden="true"><i class="zl" style="width:${(100 * e).toFixed(1)}%"></i><i class="zw" style="width:${(100 * (1 - e)).toFixed(1)}%"></i>
      <i class="tick" style="left:${(100 * e).toFixed(1)}%"></i><i class="tick" style="left:${(100 * tp1).toFixed(1)}%"></i>
      <i class="dot ${mv >= 0 ? "up" : "down"}" style="left:${(100 * at).toFixed(1)}%"></i></div>`;
}

/** Training size: the signal's tracked size ($50 risk) scaled to the push risk ($10); stats stay in R. */
const pushRisk = () => (SU().rules && SU().rules.push_risk_usd) || 10;
const sgK = () => pushRisk() / ((SU().rules && SU().rules.risk_usd) || 50);

function sgCard(x) {
  const pc = (p) => sgn(100 * (p / x.entry - 1), 1) + "%";
  const k = sgKey(x);
  return `<li class="card sgc" data-sid="${esc(x.id)}">
    ${x.type === "wave" ? `<div class="wavebadge">${esc(t("wave_badge"))}</div>` : x.type === "friend" ? `<div class="friendbadge">${esc(t("friend_badge"))}</div>` : ""}
    <div class="sgh">${badge(x.symbol, x.coin)}<span class="cn">${esc(x.coin)}</span><span class="sside ${x.side}">${esc(t("side_" + x.side))}</span>
      <span class="tfb">${tfLabel(x.tf)}</span><span class="tm">${esc(sgTime(x.time))}</span></div>
    <div class="obstag">${esc(t("obs_tag"))}</div>
    ${x.against ? `<div class="against">${esc(t("against"))}</div>` : ""}
    <div class="sgst"><span class="sschip ${k}">${esc(t("ss_" + k))}</span>${x.status === "open" || x.status === "pending" ? `<span class="left">${esc(setupLeft(x))}</span>` : ""}</div>
    <div class="sglv"><span><span class="k">${esc(t("entry"))}</span>${N(fmt(x.entry))}</span>
      <span><span class="k">${esc(t("stop"))}</span>${N(fmt(x.stop), "down")}<small class="num down">${pc(x.stop)}</small></span>
      ${x.tp.length === 1 ? `<span><span class="k">${esc(t("target"))}</span>${N(fmt(x.tp[0]), "up")}<small class="num up">${pc(x.tp[0])}</small></span>` :
      `<span><span class="k">TP1</span>${N(fmt(x.tp[0]), "up")}<small class="num up">${pc(x.tp[0])}</small></span>
      <span><span class="k">TP2</span>${N(fmt(x.tp[1]), "up")}<small class="num up">${pc(x.tp[1])}</small></span>`}</div>
    ${x.notional ? `<div class="sgsize">${esc(t("sg_size", { n: Math.round(x.notional * sgK()).toLocaleString("en-US"), m: Math.round(x.margin * sgK()).toLocaleString("en-US"), r: pushRisk() }))}</div>` : ""}
    ${x.status === "pending" ? "" : `<div class="sglive" data-sgsym="${esc(x.symbol)}" data-sid="${esc(x.id)}">${sgLiveHtml(x)}</div>`}</li>`;
}

const SG_FILTERS = [["all", "f_all"], ["open", "f_open"], ["closed", "f_closed"], ["long", "LONG"], ["short", "SHORT"], ["1h", "1H"], ["4h", "4H"]];
const sgOpen = (x) => x.status === "open" || x.status === "pending";      // pending: a friend limit order
const sgMatch = (f, x) => f === "all" || (f === "open" ? sgOpen(x) : f === "closed" ? !sgOpen(x) :
  f === "long" || f === "short" ? x.side === f : x.tf === f);

/** Equity curve card (setups.curve from paper.py): cumulative R per day for all / breakout / wave,
 *  drawn as 3D neon ribbons over a glowing grid (canvas, see curve3D). */
function curveCard(cv) {
  if (!cv || !cv.days || cv.days.length < 2) return "";
  const keys = [["all", "#c9a7ff"], ["breakout", "#ff3fb4"], ["wave", "#3fa9ff"]];
  const last = cv.days[cv.days.length - 1], lab = (k) => (k === "all" ? t("cv_all") : t("sg_" + k));
  const legend = keys.map(([k, c]) => `<button type="button" class="cvk${(S.cvKey || "all") === k ? " on" : ""}" data-cv="${k}" style="--c:${c}"><i></i>${esc(lab(k))} ${N(sgn(last[k], 1) + "R")}</button>`).join("");
  const per = cv.usd_per_1m == null ? "—" : (cv.usd_per_1m >= 0 ? "+" : "−") + "$" + Math.abs(cv.usd_per_1m).toFixed(0);
  return `<div class="card cvcard"><div class="pk">${esc(t("cv_title"))}</div>
    <div class="cv3d"><canvas id="cv3d" role="img" aria-label="${esc(t("cv_title"))}"></canvas></div>
    <div class="cvleg cvkeys">${legend}</div>
    <div class="cvleg">${esc(t("cv_dd"))}: ${N(sgn(cv.max_dd_r, 1) + "R")} &nbsp; ${esc(t("cv_1m"))}: ${N(per)}</div>${last.all_slip != null ? `<div class="cvleg">${esc(t("sg_slip"))}: ${N(sgn(last.all_slip, 1) + "R")}</div>` : ""}</div>`;
}

const CV3 = { raf: 0, key: "", t0: 0 };
/** Equity curve, "cinematic neon": the chosen series as a glowing gradient line in perspective over a neon floor, the
 *  other two as thin lines, bokeh lights and sparks; draws in once per data update. Drawn at 760x560 and scaled. */
function curve3D(cv) {
  cancelAnimationFrame(CV3.raf);
  const el = $("cv3d");
  if (!el || !cv || !cv.days || cv.days.length < 2) return;
  const COLS = { all: null, breakout: "#ff3fb4", wave: "#3fa9ff" };
  const sk = COLS[S.cvKey] !== undefined ? S.cvKey : "all";
  const days = cv.days, n0 = days.length;
  const key = sk + ":" + n0 + ":" + days[n0 - 1].d + ":" + days[n0 - 1][sk];
  if (CV3.key !== key) { CV3.key = key; CV3.t0 = performance.now(); }
  const box = el.parentElement, dpr = Math.min(2, window.devicePixelRatio || 1);
  const BW = box.clientWidth || 340, W = 760, H = 560, sc = BW / W;
  el.width = Math.round(BW * dpr); el.height = Math.round(H * sc * dpr); el.style.height = Math.round(H * sc) + "px";
  const g = el.getContext("2d");
  const smooth = (raw, N = 200) => { const o = []; for (let k = 0; k < N; k++) { const t = (k / (N - 1)) * (n0 - 1), i = Math.floor(t), u = t - i;
    const p0 = raw[Math.max(0, i - 1)], p1 = raw[i], p2 = raw[Math.min(n0 - 1, i + 1)], p3 = raw[Math.min(n0 - 1, i + 2)];
    o.push(0.5 * (2 * p1 + (-p0 + p2) * u + (2 * p0 - 5 * p1 + 4 * p2 - p3) * u * u + (-p0 + 3 * p1 - 3 * p2 + p3) * u * u * u)); } return o; };
  const raw = { all: days.map((d) => d.all), breakout: days.map((d) => d.breakout), wave: days.map((d) => d.wave) };
  const sm = { all: smooth(raw.all), breakout: smooth(raw.breakout), wave: smooth(raw.wave) }, N = 200;
  const allv = [...raw.all, ...raw.breakout, ...raw.wave, 0], lo = Math.min(...allv), hi = Math.max(...allv);
  const X = (i) => -1.3 + (3.05 * i) / (N - 1), Y = (v) => -0.55 + (1.35 * (v - lo)) / (hi - lo || 1), FL = -0.78;
  const yaw = -0.55, pitch = 0.12, dist = 3.4, fov = 2.3, cx = 0.43, cy = 0.57;
  const P = (x, y, z) => { const cs = Math.cos(yaw), sn = Math.sin(yaw), cp = Math.cos(pitch), sp = Math.sin(pitch);
    const x1 = x * cs + z * sn, z1 = -x * sn + z * cs, y1 = y * cp - z1 * sp, z2 = y * sp + z1 * cp + dist, f = (W * fov) / z2 / 2.2;
    return [W * cx + x1 * f, H * cy - y1 * f, z2, f]; };
  const poly = (ps) => { g.beginPath(); ps.forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]))); };
  let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const bokeh = Array.from({ length: 34 }, () => [rnd() * W, rnd() * H, 4 + rnd() * 16, rnd() < 0.5 ? "255,60,200" : "80,170,255", 0.12 + rnd() * 0.25]);
  const sparks = Array.from({ length: 140 }, () => [Math.floor(rnd() * N), (rnd() - 0.5) * 40, (rnd() - 0.7) * 60, rnd() < 0.5 ? "255,120,220" : "120,220,255", rnd() * 1.8 + 0.3, rnd() * 6.28]);
  const fmt = (v) => (v >= 0 ? "+" : "−") + Math.abs(v).toFixed(1) + "R";
  const last = raw[sk][n0 - 1];
  const lab = sk === "all" ? t("cv_all") : t("sg_" + sk);
  function frame(now) {
    const prog = Math.min(1, (now - CV3.t0) / 1400), ease = 1 - Math.pow(1 - prog, 3), m = Math.max(2, Math.round(ease * N));
    g.setTransform(dpr * sc, 0, 0, dpr * sc, 0, 0);
    let bg = g.createLinearGradient(0, 0, 0, H); bg.addColorStop(0, "#05031a"); bg.addColorStop(0.6, "#0d0630"); bg.addColorStop(1, "#1a0838");
    g.fillStyle = bg; g.fillRect(0, 0, W, H);
    for (const [x, y, r, col] of [[W * 0.78, H * 0.25, W * 0.6, "80,120,255"], [W * 0.15, H * 0.9, W * 0.6, "255,40,170"]]) {
      const rg = g.createRadialGradient(x, y, 10, x, y, r); rg.addColorStop(0, `rgba(${col},.27)`); rg.addColorStop(1, `rgba(${col},0)`); g.fillStyle = rg; g.fillRect(0, 0, W, H); }
    for (const [x, y, r, col, a] of bokeh) { const rg = g.createRadialGradient(x, y, 0, x, y, r); rg.addColorStop(0, `rgba(${col},${a})`); rg.addColorStop(1, `rgba(${col},0)`); g.fillStyle = rg; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); }
    g.lineWidth = 1;
    for (let k = 0; k <= 22; k++) { const z = -2 + (4.5 * k) / 22, a = P(-3.5, FL, z), b = P(3.5, FL, z), gr = g.createLinearGradient(a[0], 0, b[0], 0);
      gr.addColorStop(0, "rgba(255,60,200,.35)"); gr.addColorStop(1, "rgba(80,170,255,.35)"); g.strokeStyle = gr; g.globalAlpha = 0.25 + (0.5 * k) / 22; poly([a, b]); g.stroke(); }
    g.globalAlpha = 1; g.strokeStyle = "rgba(140,120,255,.22)";
    for (let k = 0; k <= 30; k++) { const x = -3.5 + (7 * k) / 30; poly([P(x, FL, -2), P(x, FL, 2.5)]); g.stroke(); }
    g.fillStyle = "rgba(120,200,255,.75)";
    for (let i = Math.max(1, Math.round(n0 / 6)); i < n0; i += Math.max(1, Math.round(n0 / 6))) { const k = Math.round((i / (n0 - 1)) * (N - 1)), p = P(X(k), FL, 0.25);
      g.font = `700 ${Math.max(9, Math.min(15, p[3] * 0.055))}px ui-monospace, Menlo, monospace`; g.fillText(days[i].d.slice(8, 10) + "." + days[i].d.slice(5, 7), p[0] - 16, p[1] + 12); }
    const ps = sm[sk].map((v, i) => P(X(i), Y(v), 0)).slice(0, m);
    for (let i = 0; i < n0; i++) { const k = Math.round((i / (n0 - 1)) * (N - 1)); if (k >= m) break;
      const a = ps[k], b = P(X(k), FL, 0), gr = g.createLinearGradient(0, a[1], 0, b[1]); gr.addColorStop(0, "rgba(120,200,255,.35)"); gr.addColorStop(1, "rgba(120,200,255,0)");
      g.strokeStyle = gr; poly([a, b]); g.stroke(); }
    g.setLineDash([4, 6]); g.strokeStyle = "rgba(255,255,255,.35)"; poly([P(-1.4, Y(0), 0), P(1.8, Y(0), 0)]); g.stroke(); g.setLineDash([]);
    for (const k2 of ["all", "breakout", "wave"]) { if (k2 === sk) continue;
      const col = COLS[k2] || "#c8b8ff"; g.save(); g.globalAlpha = 0.5; g.strokeStyle = col; g.lineWidth = 1.4; g.shadowColor = col; g.shadowBlur = 10;
      poly(sm[k2].map((v, i) => P(X(i), Y(v), 0)).slice(0, m)); g.stroke(); g.restore(); }
    const area = [...ps, P(X(m - 1), FL, 0), P(X(0), FL, 0)], ag = g.createLinearGradient(0, P(0, Y(hi), 0)[1], 0, P(0, FL, 0)[1]);
    ag.addColorStop(0, "rgba(120,140,255,.32)"); ag.addColorStop(1, "rgba(255,60,200,0)"); g.fillStyle = ag; poly(area); g.closePath(); g.fill();
    const full = sm[sk].map((v, i) => P(X(i), Y(v), 0)), lg = g.createLinearGradient(full[0][0], 0, full[N - 1][0], 0);
    if (sk === "all") { lg.addColorStop(0, "#ff8a3d"); lg.addColorStop(0.35, "#ff2fa0"); lg.addColorStop(0.65, "#8b5cff"); lg.addColorStop(1, "#22e3ff"); }
    else { lg.addColorStop(0, "#ffffff"); lg.addColorStop(1, COLS[sk]); }
    for (const [w, a, b] of [[18, 0.12, 40], [9, 0.35, 24], [4.5, 1, 12]]) { g.save(); g.globalAlpha = a; g.strokeStyle = lg; g.lineWidth = w; g.lineJoin = "round"; g.lineCap = "round";
      g.shadowColor = sk === "all" ? "#ff4fd8" : COLS[sk]; g.shadowBlur = b; poly(ps); g.stroke(); g.restore(); }
    g.strokeStyle = "rgba(255,255,255,.95)"; g.lineWidth = 1.6; poly(ps); g.stroke();
    g.fillStyle = "#fff"; g.shadowColor = "#6fd8ff"; g.shadowBlur = 10;
    for (let i = 0; i < n0; i++) { const k = Math.round((i / (n0 - 1)) * (N - 1)); if (k >= m) break; const p = ps[k]; g.beginPath(); g.arc(p[0], p[1], Math.max(1.4, p[3] * 0.008), 0, 7); g.fill(); }
    g.shadowBlur = 0;
    for (const [k, dx, dy, col, r, ph] of sparks) { if (k >= m) continue; const p = ps[k], tw = 0.35 + 0.65 * Math.abs(Math.sin(now / 700 + ph));
      g.fillStyle = `rgba(${col},${tw})`; g.beginPath(); g.arc(p[0] + dx, p[1] + dy - (now / 60 + ph * 40) % 30, r, 0, 7); g.fill(); }
    const e = ps[ps.length - 1], pulse = 50 + Math.sin(now / 400) * 10, eg = g.createRadialGradient(e[0], e[1], 0, e[0], e[1], pulse);
    eg.addColorStop(0, "rgba(34,227,255,.8)"); eg.addColorStop(1, "rgba(34,227,255,0)"); g.fillStyle = eg; g.beginPath(); g.arc(e[0], e[1], pulse, 0, 7); g.fill();
    g.fillStyle = "#fff"; g.beginPath(); g.arc(e[0], e[1], 6, 0, 7); g.fill();
    if (prog === 1) { g.font = "900 24px -apple-system, Helvetica, sans-serif"; const s = fmt(last); g.fillStyle = "#fff"; g.shadowColor = "#22e3ff"; g.shadowBlur = 16;
      g.fillText(s, e[0] - g.measureText(s).width - 12, e[1] - 18); g.shadowBlur = 0; }
    g.font = "900 46px -apple-system, Helvetica, sans-serif"; const hg = g.createLinearGradient(24, 0, 280, 0);
    hg.addColorStop(0, "#ff8a3d"); hg.addColorStop(0.5, "#ff2fa0"); hg.addColorStop(1, "#22e3ff"); g.fillStyle = hg; g.shadowColor = "#ff2fa0"; g.shadowBlur = 20;
    g.fillText(fmt(last), 24, 62); g.shadowBlur = 0;
    g.font = "600 15px -apple-system, Helvetica, sans-serif"; g.fillStyle = "rgba(220,225,255,.8)";
    g.fillText(`${lab} · ${days[0].d.slice(8, 10)}.${days[0].d.slice(5, 7)} → ${days[n0 - 1].d.slice(8, 10)}.${days[n0 - 1].d.slice(5, 7)} · paper`, 24, 88);
  }
  let vis = true;
  if (window.IntersectionObserver) new IntersectionObserver((es) => { vis = es[0].isIntersecting; if (vis) loop(); }).observe(el);
  function loop() { cancelAnimationFrame(CV3.raf); const step = (now) => { if (!el.isConnected) return; frame(now); if (vis && !document.hidden) CV3.raf = requestAnimationFrame(step); }; CV3.raf = requestAnimationFrame(step); }
  frame(performance.now()); loop();
}

function renderSignals() {
  riskCard(); carryCard(); dailyCall().then(gameCard).then(twinCard); dayCardBtn();
  $("setups-title").textContent = t("setups_title");
  $("setups-explain").textContent = t("setups_explain");
  const su = SU(), rr = (v, d = 2) => (v == null ? "—" : sgn(v, d) + "R");
  const per = (label, st) => {
    const a = st ? st.all : { n: 0, closed: 0, win: null, avg_r: null, total_r: 0 };
    const c = (k, v, extra = "") => `<div class="sgc5"><span class="k">${esc(t(k))}</span><span class="v num ${extra}">${v}</span></div>`;
    return `<div class="sgper"><div class="pk">${esc(label)}</div><div class="sggrid">
      ${c("sg_n", a.n)}${c("sg_closed", a.closed)}${c("sg_win", a.win == null ? "—" : Math.round(a.win) + "%")}
      ${c("sg_avg", rr(a.avg_r), a.avg_r == null ? "" : cls(a.avg_r))}${c("sg_tot", rr(a.closed ? a.total_r : null, 1), a.closed ? cls(a.total_r) : "")}</div>${a.closed && a.total_r_slip != null ? `<div class="sgslip" style="font-size:12px;opacity:.75;margin-top:6px">${esc(t("sg_slip"))}: <span class="num ${cls(a.total_r_slip)}">${rr(a.total_r_slip, 1)}</span> · ${esc(t("sg_avg"))} <span class="num ${cls(a.avg_r_slip)}">${rr(a.avg_r_slip)}</span></div>` : ""}</div>`;
  };
  const closedN = su.stats ? su.stats.all.closed : 0;
  const one = (st) => (st ? { all: st } : null);            // a per-type sub-stat in per()'s shape
  const since = su.live_since ? dayLabel(su.live_since, true) : "—";
  const wa = (st) => {                                      // live since start: with vs against the market
    if (!st || !st.with) return "";
    const one = (k, a) => `<div class="sgwa ${k === "against" ? "ag" : k === "wave" ? "wv" : ""}"><span class="k">${esc(t("sg_" + k))}</span>
      <span class="v num">${a.n} · ${a.closed ? `<span class="${cls(a.avg_r)}">${rr(a.avg_r)}</span>` : "—"}</span></div>`;
    return `<div class="sgwarow">${one("with", st.with)}${one("against", st.against)}</div>`;
  };
  // every type has its own stats line (observation only, see CLAUDE.md); with / against = breakout + wave 3
  $("sg-stats").innerHTML = `<div class="card sgstats">${per(t("sg_type_since", { type: t("sg_breakout"), d: since }), one(su.stats && su.stats.breakout))}
    ${per(t("sg_type_since", { type: t("sg_wave"), d: since }), one(su.stats && su.stats.wave))}${wa(su.stats)}${su.stats_friend ? `<div class="friendnote">${esc(t("friend_note"))}</div>${per(t("sg_friend"), su.stats_friend)}` : ""}${closedN < 20 ? `<div class="sgfew">${esc(t("sg_few"))}</div>` : ""}</div>`;
  $("sg-filters").innerHTML = SG_FILTERS.map(([f, k]) =>
    `<button type="button" data-f="${f}" class="${S.sgFilter === f ? "on" : ""}" aria-pressed="${S.sgFilter === f}">${esc(k.startsWith("f_") ? t(k) : k)}</button>`).join("");
  const byTime = (a, b) => (a.time < b.time ? 1 : a.time > b.time ? -1 : 0);
  const all = su.open.concat(su.closed).sort(byTime);
  const list = (rows) => {
    const shown = rows.slice(0, S.sgShown);
    return `<ul class="sglist">${shown.map(sgCard).join("")}</ul>` +
      (rows.length > shown.length ? `<button class="more sgmore" id="sg-more" type="button">${esc(t("sg_more"))}</button>` : "");
  };
  const f = S.sgFilter;
  let html;
  if (!su.open.length && (f === "all" || f === "open")) {
    html = `<div class="card sgempty">${esc(t("sg_empty"))}</div>`;
    if (f === "all" && su.closed.length) html += `<h3 class="h3">${esc(t("sg_latest"))}</h3>` + list(su.closed.slice().sort(byTime));
  } else {
    const rows = all.filter((x) => sgMatch(f, x));
    html = rows.length ? list(rows) : `<div class="card sgempty">${esc(t("sg_nomatch"))}</div>`;
  }
  if (su.filter) {                                          // market filter for new signals (set by the scanner)
    const m = su.filter.market;
    html = `<div class="mfline ${m === "bear" ? "bear" : m === "bull" ? "bull" : ""}">${esc(t(m === "bear" || m === "bull" || m === "side" ? "mf_" + m : "mf_none"))}</div>` + html;
  }
  $("sg-list").innerHTML = `<p class="testmode">${esc(t("test_mode"))}</p>` + curveCard(su.curve) + html;
  curve3D(su.curve);
}

const activeSetup = (sym) => (S.setupView && S.setupView.symbol === sym ? setupById(S.setupView.id) || S.setupView : null);

/** The signal opened from the Signals tab, above the chart (entry, stop, TPs, live R); the chart draws its lines. */
function renderSetupBanner(sym) {
  const x = activeSetup(sym);
  const el = $("setup-banner");
  el.hidden = !x;
  if (!x) return;
  const r = setupR(x, setupPx(x));
  const time = `${x.time.slice(8, 10)}.${x.time.slice(5, 7)} ${x.time.slice(11, 16)} UTC`;
  el.innerHTML = `<div class="shead"><span class="sside ${x.side}">${esc(t("setup_lbl").toUpperCase())} ${tfLabel(x.tf)} · ${esc(t("side_" + x.side))}</span>
      <button class="sx" id="setup-x" type="button" aria-label="${esc(t("close"))}">✕</button></div>
    ${x.type === "wave" ? `<div class="wavebadge">${esc(t("wave_badge"))}</div>` : x.type === "friend" ? `<div class="friendbadge">${esc(t("friend_badge"))}</div>` : ""}<div class="obstag">${esc(t("obs_tag"))}</div>${x.against ? `<div class="against">${esc(t("against"))}</div>` : ""}
    <div class="when">${esc(time)} · ${esc(setupStatus(x))}${x.status === "open" || x.status === "pending" ? " · " + esc(setupLeft(x)) : ""}</div>
    <div class="slv"><span><span class="k">${esc(t("entry"))}</span>${N(fmt(x.entry))}</span><span><span class="k">${esc(t("stop"))}</span>${N(fmt(x.stop), "down")}</span>
      ${x.tp.length === 1 ? `<span><span class="k">${esc(t("target"))}</span>${N(fmt(x.tp[0]), "up")}</span>` :
      `<span><span class="k">TP1</span>${N(fmt(x.tp[0]), "up")}</span><span><span class="k">TP2</span>${N(fmt(x.tp[1]), "up")}</span>`}</div>
    ${x.status === "pending" ? "" : `<div class="snow ${cls(r)}">${esc(t("su_now", { r: sgn(r) + "R" }))}</div>`}<div class="snote">${esc(t("setups_not"))}</div>`;
}

/** The plan on the Signal tab: none (> 10% below the level), dim (3-10%: greyed, "plan if it breaks out"), full. */
function planZone(sym, L) {
  if (L.open) return "full";
  const st = levelStatus(sym);
  return st === "far" ? "none" : st === "near" ? "dim" : "full";
}

function renderPlan(sym, L) {
  if (!isBot(sym)) {                          // scanner-only coin: no bot plan; the signal's plan if one is open
    const x = activeSetup(sym);
    $("ladder").hidden = $("tps").hidden = $("sig-status").hidden = true;
    $("noplan").hidden = !!x;
    $("entered-btn").hidden = !x;
    $("noplan").innerHTML = `<span class="k">${esc(t("nobot_k"))}</span>${esc(t("nobot"))}`;
    return;
  }
  const z = planZone(sym, L), s = S.bySym[sym];
  $("noplan").hidden = z !== "none";
  $("ladder").hidden = $("tps").hidden = $("entered-btn").hidden = z === "none";
  $("ladder").classList.toggle("dim", z === "dim");
  $("tps").classList.toggle("dim", z === "dim");
  if (z === "none") {
    const below = 100 * (1 - price(sym) / s.level);
    $("noplan").innerHTML = `<span class="k">${esc(t("no_signal_k"))}</span>${esc(t("no_signal", { x: below.toFixed(1), lvl: fmt(s.level) }))}`;
  } else {
    renderLadder(sym, L);
    renderTps(L);
  }
  $("sig-status").hidden = z === "none";
  $("sig-status").textContent = signalSentence(sym, L);
  if (activeSetup(sym)) {                     // an intraday signal is open on this page: its plan (banner) replaces the bot's
    $("noplan").hidden = $("ladder").hidden = $("tps").hidden = $("sig-status").hidden = true;
    $("entered-btn").hidden = false;                                       // "I entered" prefilled with the signal
  }
}

/** The line under the chart: when the daily level steps down if no new highs come. */
function projText(sym) {
  const st = levelSteps(sym).slice(0, 2);
  if (!st.length) return t("lvl_same");
  return t("lvl_drop", { list: st.map((x) => t("lvl_step", { n: nDays(x.n), p: fmt(x.p) })).join(", ") });
}

/* 20-candle levels of the chart's timeframe: highest high / lowest low of the last 20 CLOSED candles (a guide). */
const TF_SEC = { "15m": 900, "1h": 3600, "4h": 14400, "1d": 86400 };
const rowSec = (r) => (typeof r.time === "number" ? r.time : Date.parse(r.time + "T00:00:00Z") / 1000);

function updateLv20() {
  const L = S.lv;
  if (!L || !S.series) return;
  const now = Date.now() / 1000;
  const rows = (S.klines[kkey(L.sym, L.tf)] || {}).rows || L.rows;    // the live cache when there is one
  const closed = rows.filter((r) => rowSec(r) + TF_SEC[L.tf] <= now).slice(-20);
  if (closed.length < 2) return;
  const hi = Math.max(...closed.map((r) => r.high)), lo = Math.min(...closed.map((r) => r.low));
  if (hi === L.hi && lo === L.lo) return;
  L.hi = hi; L.lo = lo;
  L.hiLine.applyOptions({ price: hi });
  L.loLine.applyOptions({ price: lo });
}

/** Today's daily candle so far (UTC): the newest Binance kline if it is today's, else the export's; widened by the
    live price (the klines are cached for up to 5 minutes). null if unknown. */
function todayBar(sym) {
  const day0 = Math.floor(Date.now() / 86400000) * 86400, p = price(sym);
  const k = S.klines[sym];
  let bar = null;
  if (k && k.rows.length && k.rows[k.rows.length - 1].time === day0) bar = k.rows[k.rows.length - 1];
  const td = S.bySym[sym].today;
  if (!bar && td && td[0] === new Date(day0 * 1000).toISOString().slice(0, 10)) bar = { high: td[2], low: td[3] };
  return bar ? { high: Math.max(bar.high, p), low: Math.min(bar.low, p) } : null;
}

/** Today's candle so far in filtered ATRs vs the 2 ATR filter: { x, lim, skip }, or null if unknown. */
function candleFilter(sym) {
  const bar = todayBar(sym), atr = S.bySym[sym].atr, lim = S.data.rules.skip_range_atr || 2;
  if (!bar || !atr) return null;
  const x = (bar.high - bar.low) / atr;
  return { x, lim, skip: x > lim };
}

/** The 2 ATR candle filter line under the plan: what B does if the day closes above the level now. */
function filterStatus(sym) {
  const c = candleFilter(sym);
  if (!c) return "";
  return `<div class="fstat ${c.skip ? "bad" : "ok"}">${esc(t(c.skip ? "f_skip" : "f_ok", { x: c.x.toFixed(1), f: c.lim }))}</div>`;
}

/** The sentence under the take-profit boxes; above the level it follows the candle filter. */
function signalSentence(sym, L) {
  const s = S.bySym[sym];
  if (L.open) return t("in_pos", { v: L.p.variant, date: L.p.entry_date, r: sgn(liveR(L.p, price(sym))) + "R", stop: fmt(L.p.stop) });
  if (L.above) {
    const c = candleFilter(sym);
    return c && c.skip ? t("above_skip", { lvl: fmt(s.level), x: c.x.toFixed(1) }) : t("above_now", { lvl: fmt(s.level) });
  }
  return t("wait", { lvl: fmt(s.level), d: dist(sym).toFixed(1) });
}

function renderHero(sym, L) {
  const s = S.bySym[sym], ch = change(sym);
  const opts = S.data.symbols.slice().sort((a, b) => a.coin.localeCompare(b.coin))
    .map((x) => `<option value="${esc(x.symbol)}"${x.symbol === sym ? " selected" : ""}>${esc(x.coin)}</option>`).join("");
  $("sig-hero").innerHTML = `
    <div class="hero-top">${badge(sym, s.coin, "lg")}
      <label class="picker"><span class="cname">${esc(s.coin)}</span><span class="chev">▾</span>
        <select id="coin-select" aria-label="Coin">${opts}</select></label>
      ${isBot(sym) ? `<span class="schip ${L.open ? "long" : "wait"}">${esc(L.open ? t("chip_long") : t("chip_wait"))}</span>` : ""}</div>
    <div class="hero-price">${NL("px", sym, fmt(price(sym)), "big")}${ch == null ? "" : NL("chg", sym, sgn(ch) + "%", "chg " + cls(ch))}</div>`;
  $("coin-select").addEventListener("change", (e) => { S.coin = e.target.value; renderSignal(); });
}

/** Vertical ladder: TP2, TP1, entry, the current price, stop at true scale; the label rows are pushed apart. */
function renderLadder(sym, L) {
  const now = price(sym), H = 330, PAD = 22, GAP = 46;
  const items = [
    { k: "tp2", name: "TP2", p: L.tp2, col: PAL().up },
    { k: "tp1", name: "TP1", p: L.tp1, col: PAL().up },
    { k: "entry", name: t("entry"), p: L.entry, col: PAL().text },
    { k: "now", name: t("now"), p: now, col: PAL().blue },
    { k: "stop", name: t("stop"), p: L.stop, col: PAL().down },
  ].sort((a, b) => b.p - a.p);
  const hi = Math.max(...items.map((i) => i.p)), lo = Math.min(...items.map((i) => i.p));
  const y = (p) => PAD + ((hi - p) / (hi - lo || 1)) * (H - 2 * PAD);
  items.forEach((i) => { i.y = y(i.p); i.ly = i.y; });
  for (let n = 1; n < items.length; n++) items[n].ly = Math.max(items[n].ly, items[n - 1].ly + GAP);
  items[items.length - 1].ly = Math.min(items[items.length - 1].ly, H - PAD);
  for (let n = items.length - 2; n >= 0; n--) items[n].ly = Math.min(items[n].ly, items[n + 1].ly - GAP);
  items[0].ly = Math.max(items[0].ly, PAD);
  for (let n = 1; n < items.length; n++) items[n].ly = Math.max(items[n].ly, items[n - 1].ly + GAP);
  const yE = y(L.entry), rr = (L.tp2 - L.entry) / (L.entry - L.stop);
  const note = L.open ? t("pos_note", { v: L.p.variant, date: L.p.entry_date }) : t(L.above ? "plan_close" : "plan");
  $("ladder").innerHTML = `
    <div class="lad-head"><span class="tag long">LONG · 1D · R:R 1:${rr.toFixed(1)}</span><span class="tag note">${esc(note)}</span></div>
    ${!L.open && L.above ? filterStatus(sym) : ""}
    <div class="ladder">
      <div class="track"></div>
      <div class="zone g" style="top:${y(L.tp2).toFixed(1)}px;height:${(yE - y(L.tp2)).toFixed(1)}px"></div>
      <div class="zone r" style="top:${yE.toFixed(1)}px;height:${(y(L.stop) - yE).toFixed(1)}px"></div>
      <svg class="links" viewBox="0 0 46 ${H}" preserveAspectRatio="none">${items.map((i) =>
        `<path d="M14 ${i.y.toFixed(1)} C30 ${i.y.toFixed(1)} 30 ${i.ly.toFixed(1)} 46 ${i.ly.toFixed(1)}" stroke="${i.col}" stroke-opacity="0.6" fill="none" stroke-width="1.2"/>`).join("")}</svg>
      ${items.map((i) => `<div class="dot" style="top:${i.y.toFixed(1)}px;background:${i.col}${i.k === "now" ? ";box-shadow:0 0 0 4px rgba(76,141,255,.25)" : ""}"></div>`).join("")}
      ${items.map((i) => {
        const pc = 100 * (i.p / now - 1);
        return `<div class="lrow ${i.k === "now" ? "now" : ""}" style="top:${i.ly.toFixed(1)}px">
          <span class="name">${esc(i.name)}</span>${N(fmt(i.p), "lp")}
          ${i.k === "now" ? `<span class="lpc"></span>` : N(sgn(pc) + "%", "lpc " + cls(pc))}</div>`;
      }).join("")}
    </div>`;
}

function renderTps(L) {
  const pc = (x) => 100 * (x / L.entry - 1);
  const p1 = fmt(L.tp1), p2 = fmt(L.tp2);
  $("tps").classList.toggle("stack", Math.max(p1.length, p2.length) > 9);   // long tiny-coin prices: one per row
  $("tps").innerHTML = `
    <div class="tp"><div class="k">${esc(t("take"))} 1</div>${N(sgn(pc(L.tp1)) + "%", "v")} ${N(p1, "p")}</div>
    <div class="tp"><div class="k">${esc(t("take"))} 2</div>${N(sgn(pc(L.tp2)) + "%", "v")} ${N(p2, "p")}</div>
    <div class="tp trail"><div class="k">${esc(t("take"))} 3</div><span class="v">${esc(t("trailing"))}</span></div>`;
}

/** The timeframe switch above the chart; 15m / 1H / 4H only for coins with Binance spot data. */
function renderTfs(sym) {
  if (!hasSpot(sym)) S.tf = "1d";
  $("tfs").innerHTML = TFS.filter(([tf]) => tf === "1d" || hasSpot(sym))
    .map(([tf, label]) => `<button type="button" data-tf="${tf}" class="${tf === S.tf ? "on" : ""}">${label}</button>`).join("");
}

async function renderSignal() {
  const sym = S.coin, L = levelsFor(sym), s = S.bySym[sym];
  $("coin-back-t").textContent = t("back");
  $("coin-waves").textContent = t("w_btn", { coin: S.bySym[sym].coin });
  storeSet("meller_last_coin", sym);
  $("entered-btn").textContent = t("i_entered");
  renderHero(sym, L);
  renderPlan(sym, L);
  renderSigNews(sym);
  renderTfs(sym);
  renderSetupBanner(sym);
  renderLiq(sym);
  const bot = isBot(sym);
  $("lvl-legend").innerHTML = `<span><i></i>${esc(t("lv20"))}</span>` + (bot ? `<span><i class="bot"></i>${esc(t("bot_level"))}</span>` : "") +
    (bot && S.tf === "1d" ? `<span><i class="proj"></i>${esc(t("proj_level"))}</span>` : "");
  $("lvl-proj").textContent = bot ? projText(sym) : "";
  fitAll();
  const tf = S.tf;
  if (tf === "1d") await loadKlines(sym, "1d");
  else await Promise.all([loadKlines(sym, "1d"), loadKlines(sym, tf)]);   // the daily one feeds the 2 ATR filter
  const rows = await loadKlines(sym, tf);
  wsKline(sym, tf);
  if (S.coin === sym && S.tab === "signal" && !L.open && L.above) {       // today's candle now known
    renderPlan(sym, L);
    fitAll();
  }
  // only while the Signal tab is on screen: a chart built in a hidden tab has no width to size from
  if (S.coin !== sym || S.tf !== tf || S.tab !== "signal" || typeof LightweightCharts === "undefined") return;
  destroyCharts();
  S.chart = LightweightCharts.createChart($("chart"), { ...CHART_THEME(), crosshair: { mode: 0 } });
  const series = S.chart.addCandlestickSeries({
    upColor: PAL().up, downColor: PAL().down, borderVisible: false, wickUpColor: PAL().up, wickDownColor: PAL().down,
    priceFormat: { type: "custom", formatter: (p) => fmtNum(p), minMove: 1e-9 },
  });
  series.setData(rows);
  S.series = series;
  const line = (p, color, title, style = 2) => series.createPriceLine({ price: p, color, lineWidth: 2, lineStyle: style, axisLabelVisible: true, title });
  if (isBot(sym)) line(s.level, PAL().blue, t("bot_level"), 0);
  const lv = (title) => series.createPriceLine({ price: s.level, color: PAL().gold, lineWidth: 1, lineStyle: 1, axisLabelVisible: true, title });
  S.lv = { sym, tf, rows, hi: null, lo: null, hiLine: lv(""), loLine: lv("") };
  updateLv20();
  if (tf === "1d" && rows.length && isBot(sym)) {                         // projected daily level, right of the last candle
    const last = rows[rows.length - 1].time;
    const tm = (d) => (typeof last === "number" ? Date.parse(d + "T00:00:00Z") / 1000 : d);
    const pts = [{ time: last, value: s.level }];
    for (const [d, p] of levelPath(sym)) if (rowSec({ time: tm(d) }) > rowSec({ time: last })) pts.push({ time: tm(d), value: p });
    if (pts.length > 1) {
      const proj = S.chart.addLineSeries({ color: PAL().blue, lineWidth: 2, lineStyle: 2, lineType: 1, priceLineVisible: false,
        lastValueVisible: false, crosshairMarkerVisible: false, priceFormat: { type: "custom", formatter: (p) => fmtNum(p), minMove: 1e-9 } });
      proj.setData(pts);
    }
  }
  const su = S.setupView && S.setupView.symbol === sym ? setupById(S.setupView.id) || S.setupView : null;
  if (su) {                                                                // the setup opened from the Market tab
    line(su.entry, PAL().gold, t("setup_lbl"));
    line(su.stop, PAL().down, t("stop"));
    if (su.tp.length === 1) line(su.tp[0], PAL().up, t("target"));
    else { line(su.tp[0], PAL().up, "TP1"); line(su.tp[1], PAL().up, "TP2"); }
    if (tf === su.tf && rows.length && typeof rows[0].time === "number") {
      const at = Date.parse(su.time) / 1000 - TF_SEC[su.tf];
      if (rows.some((r) => r.time === at)) series.setMarkers([{ time: at, position: su.side === "long" ? "belowBar" : "aboveBar",
        color: PAL().gold, shape: su.side === "long" ? "arrowUp" : "arrowDown", text: t("setup_lbl") }]);
    }
  }
  if (L.open) {
    line(L.entry, PAL().text, t("entry"));
    line(L.stop, PAL().down, t("stop"));
    line(L.tp1, PAL().up, "TP1");
    line(L.tp2, PAL().up, "TP2");
  }
  S.chart.timeScale().fitContent();
}

/* ---------- my trade journal: on this phone only (localStorage), export / import as JSON ---------- */

const J_KEY = "meller_journal_v1";
const num = (v) => { const x = parseFloat(String(v).replace(",", ".").replace(/[^0-9.\-eE]/g, "")); return isFinite(x) ? x : NaN; };
const usd = (x) => (x < 0 ? "−$" : "+$") + Math.abs(x).toFixed(2);
const today10 = () => new Date().toISOString().slice(0, 10);

function jLoad() {
  try {
    const d = JSON.parse(localStorage.getItem(J_KEY) || "{}");
    return Array.isArray(d.trades) ? d.trades : [];
  } catch (e) { return []; }
}
function jSave(trades) {
  try { localStorage.setItem(J_KEY, JSON.stringify({ version: 1, trades })); return true; } catch (e) { return false; }
}
/** A trade from storage or an import, or null if it is not one. */
function jClean(x) {
  if (!x || typeof x !== "object" || !S.bySym[x.sym]) return null;
  const t = { id: String(x.id || Date.now() + Math.random()).slice(0, 40), sym: x.sym, entry: num(x.entry), stop: num(x.stop),
              tp1: num(x.tp1), tp2: num(x.tp2), size: num(x.size), opened: String(x.opened || "").slice(0, 10), closed: null };
  if (x.side === "short") t.side = "short";                              // from a SHORT intraday signal
  if (!(t.entry > 0 && t.size > 0 && t.stop > 0 && (t.side === "short" ? t.stop > t.entry : t.stop < t.entry))) return null;
  if (x.closed && num(x.closed.price) > 0) t.closed = { price: num(x.closed.price), date: String(x.closed.date || "").slice(0, 10) };
  return t;
}
const jR = (t, px) => (px - t.entry) / (t.entry - t.stop);
const jUsd = (t, px) => (t.side === "short" ? -1 : 1) * t.size * (px / t.entry - 1);

function openSheet() {
  const sym = S.coin, L = levelsFor(sym), p = price(sym), f = $("entry-form"), x = activeSetup(sym);
  S.sheetSide = x ? x.side : "long";
  if (x) {                                                                 // prefilled with the intraday signal
    f.entry.value = fmtNum(x.entry);
    f.stop.value = fmtNum(x.stop);
    f.tp1.value = fmtNum(x.tp[0]);
    f.tp2.value = x.tp.length > 1 ? fmtNum(x.tp[1]) : "";
    f.size.value = ((pushRisk() / sgRisk(x)) * x.entry).toFixed(2);
    $("sheet-title").textContent = `${t("i_entered")}: ${S.bySym[sym].coin} ${t("side_" + x.side)} ${tfLabel(x.tf)}`;
    $("sheet-hint").textContent = t("f_hint_sg", { r: pushRisk() });
    $("sheet").hidden = false;
    return;
  }
  const stop = L.stop, entry = p;
  const r = entry - stop;
  f.entry.value = fmtNum(entry);
  f.stop.value = fmtNum(stop);
  f.tp1.value = fmtNum(L.open ? L.tp1 : entry + 2 * r);
  f.tp2.value = fmtNum(L.open ? L.tp2 : entry + 4 * r);
  f.size.value = r > 0 ? (50 / r * entry).toFixed(2) : "";
  $("sheet-title").textContent = `${t("i_entered")}: ${S.bySym[sym].coin}`;
  $("sheet-hint").textContent = t("f_hint");
  $("sheet").hidden = false;
}

function saveSheet(e) {
  e.preventDefault();
  const f = $("entry-form");
  const tr = jClean({ id: Date.now().toString(36), sym: S.coin, entry: f.entry.value, stop: f.stop.value, tp1: f.tp1.value,
                      tp2: f.tp2.value, size: f.size.value, opened: today10(), side: S.sheetSide });
  if (!tr) { $("sheet-hint").textContent = t("f_bad"); return; }
  jSave(jLoad().concat([tr]));
  $("sheet").hidden = true;
  show("positions");
}

function renderJournal() {
  const all = jLoad().map(jClean).filter(Boolean);
  const open = all.filter((x) => !x.closed), done = all.filter((x) => x.closed).reverse();
  const cards = open.map((x) => {
    const coin = S.bySym[x.sym].coin, px = price(x.sym), r = jR(x, px), pc = (x.side === "short" ? -100 : 100) * (px / x.entry - 1);
    const bot = posOf(x.sym);
    const br = bot ? liveR(bot, px) : 0;
    const vs = bot ? `<div class="vs"><span></span><span class="h">${esc(t("me"))}</span><span class="h">${esc(t("bot"))}</span>
        <span class="k">${esc(t("entry"))}</span>${N(fmt(x.entry))}${N(fmt(bot.entry))}
        <span class="k">${esc(t("result"))}</span>${N(sgn(r) + "R", cls(r))}${N(sgn(br) + "R", cls(br))}</div>` : "";
    return `<div class="card jcard">
      <div class="phead">${badge(x.sym, coin)}<span class="cname">${esc(coin)}</span>${x.side === "short" ? `<span class="sside short">SHORT</span>` : ""}<span class="since">${esc(t("opened", { d: x.opened }))}</span></div>
      <div class="pnl">${N(sgn(r) + "R", "r " + cls(r))}${N(sgn(pc) + "%", "usd " + cls(pc))}${N(usd(jUsd(x, px)), "usd " + cls(pc))}</div>
      <div class="kv">
        <span class="k">${esc(t("entry"))}</span><span class="v">${N(fmt(x.entry))}</span>
        <span class="k">${esc(t("now"))}</span><span class="v">${N(fmt(px))}</span>
        <span class="k">${esc(t("stop"))}</span><span class="v">${N(fmt(x.stop), "down")} ${N(sgn(100 * (x.stop / px - 1), 1) + "%", "down")}</span>
        ${x.tp1 > 0 ? `<span class="k">TP1</span><span class="v">${N(fmt(x.tp1), "up")} ${N(sgn(100 * (x.tp1 / px - 1), 1) + "%", "up")}</span>` : ""}
        ${x.tp2 > 0 ? `<span class="k">TP2</span><span class="v">${N(fmt(x.tp2), "up")}</span>` : ""}
        <span class="k">${esc(t("size"))}</span><span class="v">${N("$" + x.size.toFixed(2))}</span>
      </div>${vs}
      <div class="jbtns"><button type="button" class="ghost-btn" data-close="${esc(x.id)}">${esc(t("closed_btn"))}</button>
        <button type="button" class="ghost-btn danger" data-del="${esc(x.id)}">${esc(t("delete_btn"))}</button></div>
    </div>`;
  }).join("");
  const rs = done.map((x) => jR(x, x.closed.price)), us = done.map((x) => jUsd(x, x.closed.price));
  const tr = rs.reduce((a, b) => a + b, 0), tu = us.reduce((a, b) => a + b, 0);
  const summary = done.length ? t("summary", { n: done.length, w: Math.round(100 * rs.filter((v) => v > 0).length / done.length),
                                               r: sgn(tr) + "R", u: usd(tu) }) : "";
  const hist = done.map((x, i) => `<li class="card">${badge(x.sym, S.bySym[x.sym].coin)}
      <div class="what"><div class="act">${esc(S.bySym[x.sym].coin)} ${N(fmt(x.entry))} → ${N(fmt(x.closed.price))}</div>
        <div class="when">${esc(x.opened)} … ${esc(x.closed.date)}</div></div>
      <div class="hres">${N(sgn(rs[i]) + "R", "res " + cls(rs[i]))}${N(usd(us[i]), "when " + cls(us[i]))}</div></li>`).join("");
  $("journal").innerHTML = `
    <div class="jhead"><h2 class="h2">${esc(t("my_trades"))}</h2>
      <div class="jio"><button type="button" class="ghost-btn" id="j-export">${esc(t("export_btn"))}</button>
        <button type="button" class="ghost-btn" id="j-import">${esc(t("import_btn"))}</button></div></div>
    ${cards || `<div class="card empty small">${esc(t("my_none"))}</div>`}
    ${done.length ? `<h2 class="h2">${esc(t("history_t"))}</h2><p class="jsum">${N(esc(summary))}</p><ul class="history">${hist}</ul>` : ""}`;
  $("bot-pos-title").textContent = t("bot_positions");
}

function jAction(e) {
  const c = e.target.closest("[data-close],[data-del],#j-export,#j-import");
  if (!c) return;
  const all = jLoad();
  if (c.id === "j-export") {
    const blob = new Blob([JSON.stringify({ version: 1, app: "meller-bot", exported: new Date().toISOString(), trades: all }, null, 1)],
                          { type: "application/json" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `meller-journal-${today10()}.json`;
    document.body.appendChild(a);
    a.click();
    setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
    return;
  }
  if (c.id === "j-import") { $("import-file").click(); return; }
  const id = c.dataset.close || c.dataset.del, x = all.find((y) => String(y.id) === id);
  if (!x) return;
  const coin = (S.bySym[x.sym] || {}).coin || x.sym;
  if (c.dataset.del) {
    if (!confirm(t("ask_delete", { coin }))) return;
    jSave(all.filter((y) => y !== x));
  } else {
    const v = num(prompt(t("ask_exit", { coin }), fmtNum(price(x.sym))) || "");
    if (!(v > 0)) return;
    x.closed = { price: v, date: today10() };
    jSave(all);
  }
  renderJournal();
  fitAll();
}

function jImport(e) {
  const file = e.target.files && e.target.files[0];
  if (!file) return;
  const rd = new FileReader();
  rd.onload = () => {
    try {
      const d = JSON.parse(rd.result);
      const incoming = (Array.isArray(d.trades) ? d.trades : []).map(jClean).filter(Boolean);
      if (!incoming.length) throw new Error("empty");
      const all = jLoad(), ids = new Set(all.map((y) => String(y.id)));
      const add = incoming.filter((y) => !ids.has(String(y.id)));
      jSave(all.concat(add));
      alert(t("imported", { n: add.length }));
      renderJournal();
      fitAll();
    } catch (err) { alert(t("import_bad")); }
    e.target.value = "";
  };
  rd.readAsText(file);
}

/* ---------- Позиции ---------- */

/* ---------- bot results: strategy B since its start, from data.json "bot" (paper.py's journal) ---------- */

const dayLabel = (d, long) => new Date(d + "T00:00:00Z").toLocaleDateString(S.lang === "ru" ? "ru-RU" : "en-US",
  long ? { day: "numeric", month: "long", timeZone: "UTC" } : { day: "numeric", month: "short", timeZone: "UTC" }).replace(/ /g, "\u00a0");
const usdSigned = (x) => (x < 0 ? "−$" : "+$") + Math.abs(x).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

/** Daily closed-P&L balance since the start: $10,000 + every booked exit (R x the risk per trade). */
function botSeries(bot) {
  const today = new Date().toISOString().slice(0, 10), out = [];
  const booked = bot.booked.slice().sort((a, b) => (a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : 0));
  let bal = bot.balance0, k = 0;
  for (let d = Date.parse(bot.since + "T00:00:00Z"); d <= Date.parse(today + "T00:00:00Z"); d += 86400000) {
    const ds = new Date(d).toISOString().slice(0, 10);
    while (k < booked.length && booked[k][0] <= ds) bal += booked[k++][1] * bot.risk_usd;
    out.push([ds, bal]);
  }
  while (k < booked.length) bal += booked[k++][1] * bot.risk_usd;
  if (!out.length) out.push([today, bal]);
  return { series: out, balance: bal };
}

function renderBotResults() {
  $("bot-res-title").textContent = t("bot_results");
  const bot = S.data.bot;
  if (!bot) { $("bot-results").innerHTML = ""; return; }
  const { series, balance } = botSeries(bot);
  // open B positions at the live price: only the part not booked yet (booked parts are already in the balance)
  const openUsd = S.data.positions.filter((p) => p.variant === "B")
    .reduce((a, p) => a + (liveR(p, price(p.symbol)) - (p.booked_r || 0)) * bot.risk_usd, 0);
  const eqNow = balance + openUsd;
  const pts = series.map((x) => x[1]);
  pts[pts.length - 1] = eqNow;
  const peak = Math.max(bot.balance0, ...pts), dd = peak > 0 ? (100 * (peak - eqNow)) / peak : 0;
  const tr = bot.trades, n = tr.length, wins = tr.filter((x) => x.r > 0).length, totR = tr.reduce((a, x) => a + x.r, 0);
  const chg = balance - bot.balance0, chgPct = (100 * chg) / bot.balance0;
  const stat = (k, v, c = "") => `<div class="bstat"><span class="k">${esc(k)}</span><span class="v ${c}">${v}</span></div>`;
  const lo = Math.min(...pts, bot.balance0), hi = Math.max(...pts, bot.balance0), span = hi - lo || 1;
  const X = (i) => (pts.length > 1 ? (300 * i) / (pts.length - 1) : 150), Y = (v) => (hi === lo ? 36 : 66 - (60 * (v - lo)) / span);
  const line = pts.length > 1 ? pts.map((v, i) => `${X(i).toFixed(1)},${Y(v).toFixed(1)}`).join(" ")
    : `0,${Y(pts[0]).toFixed(1)} 300,${Y(pts[0]).toFixed(1)}`;
  const col = eqNow >= bot.balance0 ? PAL().up : PAL().down;
  const curve = `<svg class="bcurve" viewBox="0 0 300 72" preserveAspectRatio="none" aria-hidden="true">
      <line x1="0" x2="300" y1="${Y(bot.balance0).toFixed(1)}" y2="${Y(bot.balance0).toFixed(1)}" stroke="${PAL().muted}" stroke-opacity="0.6" stroke-width="1" stroke-dasharray="4 4" vector-effect="non-scaling-stroke"/>
      <polyline points="0,72 ${line} 300,72" fill="${col}" fill-opacity="0.08" stroke="none"/>
      <polyline points="${line}" fill="none" stroke="${col}" stroke-width="2" vector-effect="non-scaling-stroke" stroke-linejoin="round"/></svg>
    <div class="bcurve-cap"><span>${esc(dayLabel(bot.since))} · $${bot.balance0.toLocaleString("en-US")}</span><span>${esc(t("br_now"))} · ${N(fmt(eqNow))}</span></div>`;
  const summary = `<div class="card bres"><div class="bres-head">${esc(t("br_head"))}</div><div class="bstats">
      ${stat(t("br_since"), esc(dayLabel(bot.since, S.lang === "ru")))}
      ${stat(t("br_trades"), N(String(n)))}
      ${stat(t("br_win"), n ? N(Math.round((100 * wins) / n) + "%") : "—")}
      ${stat(t("br_r"), N(sgn(totR) + "R"), n ? cls(totR) : "")}
      ${stat(t("br_bal"), `${N(usdSigned(chg))} <small>${N(sgn(chgPct) + "%")}</small>`, chg ? cls(chg) : "")}
      ${stat(t("br_dd"), N(dd.toFixed(2) + "%"), dd > 0.005 ? "down" : "")}
    </div>${curve}</div>`;
  const reason = (x) => [...x.hits, x.reason === "CLOSE_BE" ? t("rs_be") : x.reason === "CLOSE_TRAIL" ? t("rs_trail") : t("rs_stop")].join(" → ");
  const newest = tr.slice().sort((a, b) => (a.exit_date < b.exit_date ? 1 : a.exit_date > b.exit_date ? -1 : 0));
  const list = n ? `<ul class="btrades">${newest.map((x) => {
      const usd = x.r * bot.risk_usd;
      return `<li class="card btrade" data-sym="${esc(x.symbol)}">${badge(x.symbol, x.coin)}
        <div class="what"><div class="btop"><span class="cn">${esc(x.coin)}</span><span class="why">${esc(reason(x))}</span></div>
          <div class="when">${esc(dayLabel(x.entry_date))} ${N(fmt(x.entry))} → ${esc(dayLabel(x.exit_date))} ${N(fmt(x.exit))}</div></div>
        <div class="res">${N(sgn(x.r) + "R", "r " + cls(x.r))}${N(usdSigned(usd), "usd " + cls(usd))}</div></li>`;
    }).join("")}</ul>`
    : `<div class="card empty small">${esc(t("br_none", { d: dayLabel(bot.since, true) }))}</div>`;
  $("bot-results").innerHTML = summary + list;
}

function renderPositions() {
  renderJournal();
  $("slow-title").textContent = t("slow_title");
  const bear = !!(S.data.market && S.data.market.state === "bear");
  $("slow-note").hidden = !bear;
  $("slow-note").textContent = bear ? t("slow_sleep") : "";
  renderBotResults();
  const ps = S.data.positions;
  if (!ps.length) { $("positions").innerHTML = `<div class="card empty">${esc(t("no_pos"))}</div>`; return; }
  $("positions").innerHTML = ps.map((p) => {
    const px = price(p.symbol), r = liveR(p, px), usd = r * p.risk_usd;
    const tags = p.hit.map((k) => t("tp_hit", { n: k + 1 }));
    if (p.be) tags.push(t("be"));
    if (!p.in_challenge) tags.push(t("not_in_ch"));
    const kv = (k, v, c = "") => `<span class="k">${esc(k)}</span><span class="v">${N(v, c)}</span>`;
    return `<div class="card pcard" data-sym="${esc(p.symbol)}">
      <div class="phead">${badge(p.symbol, p.coin)}<span class="cname">${esc(p.coin)}</span><span class="vbadge">${esc(p.variant)}</span>
        <span class="since">${esc(t("since", { date: p.entry_date }))}</span></div>
      <div class="pnl">${N(sgn(r) + "R", "r " + cls(r))}${N(sgn(usd).replace(/^([+−])/, "$1$"), "usd " + cls(usd))}</div>
      <div class="kv">
        ${kv(t("entry"), fmt(p.entry))}${kv(t("now"), fmt(px))}${kv(t("stop"), fmt(p.stop), "down")}
        ${p.tp.length ? kv("TP1", fmt(p.tp[0]), "up") + kv("TP2", fmt(p.tp[1]), "up") : ""}
        ${kv(t("risk"), "$" + p.risk_usd.toFixed(2))}
      </div>
      ${tags.length ? `<div class="ptags">${tags.map((x) => `<span>${esc(x)}</span>`).join("")}</div>` : ""}
    </div>`;
  }).join("");
}

/* ---------- Челлендж ---------- */

/* ---------- Новости ---------- */

function ago(iso) {
  const min = Math.max(0, Math.round((Date.now() - Date.parse(iso)) / 60000));
  if (min < 1) return t("ago_now");
  if (min < 60) return t("ago_m", { n: min });
  if (min < 48 * 60) return t("ago_h", { n: Math.round(min / 60) });
  return t("ago_d", { n: Math.round(min / 1440) });
}

/** One headline: source and age, the title, coin chips; opens the original article in a new tab. */
function newsItem(it) {
  const safe = /^https?:\/\//.test(it.link) ? it.link : "#";
  const chips = it.symbols.filter((s) => S.bySym[s]).map((s) =>
    `<span class="nchip">${badge(s, S.bySym[s].coin, "xs")}<span>${esc(S.bySym[s].coin)}</span></span>`).join("");
  return `<a class="card news ${it.delisting ? "delist" : ""}" href="${esc(safe)}" target="_blank" rel="noopener noreferrer">
    <div class="nmeta"><span class="src">${esc(it.source)}</span><span class="dotsep">·</span><span>${esc(ago(it.published))}</span>
      ${it.delisting ? `<span class="dlabel">${esc(t("delisting"))}</span>` : ""}</div>
    <div class="ntitle">${esc(it.title)}</div>
    ${chips ? `<div class="nchips">${chips}</div>` : ""}
  </a>`;
}

/** The coin page's news: the last 3 headlines about this coin (delisting first); no block when there are none. */
function renderSigNews(sym) {
  const items = ((S.news && S.news.items) || []).filter((it) => it.symbols.includes(sym))
    .sort((a, b) => (b.delisting ? 1 : 0) - (a.delisting ? 1 : 0)).slice(0, 3);   // stable: newest first within each
  $("sig-news-title").hidden = !items.length;
  $("sig-news-title").textContent = t("news_coin", { coin: S.bySym[sym].coin });
  $("sig-news").innerHTML = items.map(newsItem).join("");
}

/* ---------- fitting: one-line rows step their fonts down instead of cutting a number ---------- */

/** [line selector, items that may shrink (":scope" = the line itself), smallest font in px] */
const FIT = [
  [".l1", [".price", ".cname", ".chg"], 12],
  [".sgc5", [".v"], 10],
  [".dist .lbl", [":scope"], 11],
  [".hero-top", [".cname", ".schip"], 12],
  [".hero-price", [".big"], 20],
  [".lrow", [".lp", ".name", ".lpc"], 11],
  [".tp", [".v", ".p", ".k"], 11],
  [".kv .v", [".num"], 12],
  [".pnl", [".r", ".usd"], 14],
  [".ceq", [".big", ".pct"], 14],
  [".meter .line", [".val", ".lab"], 11],
  [".history li", [".act", ".res", ".when"], 11],
  [".phead", [".cname", ".since"], 11],
  [".jsum", [".num"], 11],
  [".chead", [".name", ".meta"], 11],
  [".tabbar button", [":scope > span:last-child"], 10],
];

/** While a line is wider than its box, take 1px off its largest shrinkable font (down to the minimum). */
function fitAll() {
  for (const [boxSel, itemSels, min] of FIT) {
    for (const box of document.querySelectorAll(boxSel)) {
      if (!box.getClientRects().length) continue;                  // hidden tab
      const items = itemSels.flatMap((sel) => (sel === ":scope" ? [box] : [...box.querySelectorAll(sel)]));
      items.forEach((el) => { el.style.fontSize = ""; });
      for (let guard = 0; box.scrollWidth > box.clientWidth + 0.5 && guard < 80; guard++) {
        let best = null, size = 0;
        for (const el of items) {
          const fs = parseFloat(getComputedStyle(el).fontSize);
          if (fs > min && fs > size) { best = el; size = fs; }
        }
        if (!best) break;
        best.style.fontSize = size - 1 + "px";
      }
    }
  }
}
window.addEventListener("resize", () => {
  fitAll();
  if (bubblesOn()) startBubbles(true);
  if (S.data && S.tab === "overview" && $("heat").clientWidth !== H.w) renderHeat();
});
// desktop-mode zoom changed (index.html): rebuild the charts at the new size and re-fit the lines
window.addEventListener("mb-zoom", () => { destroyCharts(); render(); if (bubblesOn()) startBubbles(true); });
if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => fitAll());   // Manrope changes the widths

/* ---------- navigation ---------- */

/* ---------- Waves tab: automatic Elliott labels (ZigZag on closes, 3 x ATR(14), the rules of wave_test.py) ---------- */

const W_K = 3, W_N = 14, W_FIB = [0.382, 0.5, 0.618, 0.786], W_BARS = 500;

/** ATR(14) per candle as in wave_test.atrs: mean of the last 14 true ranges, null before there are 14. */
function wAtrs(b) {
  const a = new Array(b.length).fill(null), trs = [];
  for (let i = 1; i < b.length; i++) {
    trs.push(Math.max(b[i].high - b[i].low, Math.abs(b[i].high - b[i - 1].close), Math.abs(b[i].low - b[i - 1].close)));
    if (trs.length >= W_N) a[i] = trs.slice(-W_N).reduce((x, y) => x + y, 0) / W_N;
  }
  return a;
}

/** ZigZag pivots on closes, reversal = 3 x ATR(14) at the bar that confirms it (wave_test.run), oldest first:
 *  [{i, p, type: "H" | "L"}], plus the unconfirmed extreme of the current leg ({tent: true}). */
function wPivots(b) {
  const a = wAtrs(b), piv = [];
  let dir = 0, ext = 0;
  for (let i = W_N + 1; i < b.length; i++) {
    if (a[i] == null) continue;
    const c = b[i].close;
    if (dir === 0) { dir = 1; ext = i; continue; }
    const thr = W_K * a[i];
    if (dir === 1) {
      if (c > b[ext].close) ext = i;
      else if (b[ext].close - c >= thr) { piv.push({ i: ext, p: b[ext].close, type: "H" }); dir = -1; ext = i; }
    } else if (c < b[ext].close) ext = i;
    else if (c - b[ext].close >= thr) { piv.push({ i: ext, p: b[ext].close, type: "L" }); dir = 1; ext = i; }
  }
  if (dir && (!piv.length || ext > piv[piv.length - 1].i)) piv.push({ i: ext, p: b[ext].close, type: dir === 1 ? "H" : "L", tent: true });
  return piv;
}

/** The 5-wave impulse starting at confirmed pivot j, or null. Elliott's rules: wave 2 does not go beyond the start
 *  of wave 1, wave 3 is not the shortest of 1, 3, 5, wave 4 does not enter the price range of wave 1. */
function wImpulse(piv, j) {
  const q = piv.slice(j, j + 6);
  if (q.length < 6 || q.some((x) => x.tent)) return null;
  const s = q[0].type === "L" ? 1 : -1, v = q.map((x) => s * x.p);
  const w1 = v[1] - v[0], w3 = v[3] - v[2], w5 = v[5] - v[4];
  if (w1 <= 0 || w3 <= 0 || w5 <= 0 || v[2] <= v[0] || (w3 < w1 && w3 < w5) || v[4] <= v[1]) return null;
  return { up: s === 1, j, q };
}

/** Labels for the chart and the text: the latest impulse among the last pivots (1-5, then A-B-C after it), or the
 *  last 3 swings as A-B-C. */
function wCount(b) {
  const piv = wPivots(b), conf = piv.filter((x) => !x.tent).length;
  let imp = null;
  for (let j = conf - 6; j >= Math.max(0, conf - 12) && !imp; j--) imp = wImpulse(piv, j);
  const labels = [];
  if (imp) {
    imp.q.slice(1).forEach((x, k) => labels.push({ ...x, txt: String(k + 1), imp: true }));
    piv.slice(imp.j + 6, imp.j + 9).forEach((x, k) => labels.push({ ...x, txt: "ABC"[k] }));
  } else piv.slice(-3).forEach((x, k, arr) => labels.push({ ...x, txt: "ABC"[k + 3 - arr.length] }));
  return { piv, imp, labels };
}

const wFibPx = (imp, r) => imp.q[5].p - r * (imp.q[5].p - imp.q[0].p);
const wPct = (r) => String(+(r * 100).toFixed(1));

/** One or two lines of text built by the rules: the phase, the bounce zone and the invalidation level. */
function wText(c, close) {
  if (!c.imp) return [t(c.labels.length === 3 ? "w_noimp" : "w_few")];
  const imp = c.imp, d = t(imp.up ? "w_up" : "w_down");
  const ret = (imp.q[5].p - close) / (imp.q[5].p - imp.q[0].p);
  if (ret > 1) return [t("w_broken", { d })];
  let l1;
  if (ret < 0) l1 = t("w_beyond", { d });
  else {
    const near = W_FIB.find((r) => Math.abs(ret - r) <= 0.04);
    l1 = near ? t("w_done", { d, lvl: wPct(near) }) : t("w_ret", { d, n: Math.round(ret * 100) });
  }
  const z = [wFibPx(imp, 0.5), wFibPx(imp, 0.618)].sort((x, y) => x - y);
  return [l1, t("w_zone_txt", { a: fmt(z[0]), b: fmt(z[1]), side: t(imp.up ? "w_below" : "w_above"), z: fmt(imp.q[0].p) })];
}

async function wLoad(sym, tf) {
  const key = sym + "|" + tf, c = S.wk[key];
  const ttl = tf === "5m" || tf === "15m" ? 60 * 1000 : 5 * 60 * 1000;   // short timeframes: 1 minute
  if (c && Date.now() - c.at < ttl) return c.rows;
  const hosts = [...new Set([S.host, "https://api.binance.com", "https://data-api.binance.vision"].filter(Boolean))];
  for (const host of hosts) {
    try {
      const r = await fetch(`${host}/api/v3/klines?symbol=${sym}&interval=${tf}&limit=${W_BARS}`);
      if (!r.ok) continue;
      const rows = (await r.json()).map((k) => ({ time: k[0] / 1000, open: +k[1], high: +k[2], low: +k[3], close: +k[4] }));
      S.wk[key] = { at: Date.now(), rows };
      return rows;
    } catch (e) { /* next host */ }
  }
  if (tf === "1d") return S.bySym[sym].ohlc.map(([d, o, h, l, cl]) => ({ time: d, open: o, high: h, low: l, close: cl }));
  return [];
}

function wSuggest() {
  const q = $("w-search").value.trim().toUpperCase(), box = $("w-sugg");
  if (!q) { box.hidden = true; box.innerHTML = ""; return; }
  const all = S.data.symbols;
  const hits = all.filter((s) => s.coin.startsWith(q))
    .concat(all.filter((s) => !s.coin.startsWith(q) && s.coin.includes(q))).slice(0, 6);
  box.innerHTML = hits.length ? hits.map((s) => `<button type="button" data-wsym="${esc(s.symbol)}">${badge(s.symbol, s.coin)}
      <span class="cn">${esc(s.coin)}</span></button>`).join("")
    : `<div class="wnone">${esc(t("w_nomatch"))}</div>`;
  box.hidden = false;
}

function wPick(sym) {
  S.wCoin = sym;
  $("w-search").value = "";
  $("w-sugg").hidden = true;
  try { history.replaceState(null, "", "#waves/" + sym); } catch (e) { /* file:// */ }
  renderWaves();
  fitAll();
}

function renderWaves() {
  if (!S.wCoin || !S.bySym[S.wCoin]) {                   // the last coin viewed, else BTC
    const last = storeGet("meller_last_coin");
    S.wCoin = last && S.bySym[last] ? last : S.bySym.BTCUSDT ? "BTCUSDT" : S.data.symbols[0].symbol;
  }
  const sym = S.wCoin, s = S.bySym[sym], tf = S.wTf;
  $("w-title").textContent = t("w_title");
  $("w-search").placeholder = t("w_search");
  document.querySelectorAll("#w-tf button").forEach((b) => b.classList.toggle("on", b.dataset.tf === tf));
  $("w-head").innerHTML = `${badge(sym, s.coin)}<span class="cn">${esc(s.coin)}</span>
    <span class="tfb">${tf.endsWith("m") ? tf : tf.toUpperCase()}</span>`;
  $("w-legend").innerHTML = `<span><i class="wimp"></i>${esc(t("w_imp_lg"))}</span><span><i class="wzone"></i>${esc(t("w_zone_lg"))}</span>
    <span><i class="wcancel"></i>${esc(t("w_cancel_lg"))}</span>`;
  $("w-note").textContent = t("w_note");
  const key = [sym, tf, S.theme, S.lang].join("|");
  if (key !== S.wKey || (!S.wChart && S.wBusy !== key)) drawWaves(sym, tf, key);   // not twice while loading
}

async function drawWaves(sym, tf, key) {
  S.wKey = key;
  S.wBusy = key;
  if (S.wChart) { S.wChart.remove(); S.wChart = null; }
  $("w-text").innerHTML = `<span class="muted">${esc(t("w_loading"))}</span>`;
  const rows = await wLoad(sym, tf);
  if (S.wBusy === key) S.wBusy = null;
  if (S.wKey !== key || S.tab !== "waves" || typeof LightweightCharts === "undefined") return;
  if (S.wChart) { S.wChart.remove(); S.wChart = null; }
  if (!rows.length) { $("w-text").textContent = t("w_nodata"); return; }
  const P = PAL(), pf = { type: "custom", formatter: (p) => fmtNum(p), minMove: 1e-9 };
  const th = CHART_THEME();
  const ch = LightweightCharts.createChart($("w-chart"), { ...th, crosshair: { mode: 0 }, timeScale: { ...th.timeScale, timeVisible: tf !== "1d", minBarSpacing: 0.1 } });
  S.wChart = ch;
  const series = ch.addCandlestickSeries({ upColor: P.up, downColor: P.down, borderVisible: false, wickUpColor: P.up, wickDownColor: P.down, priceFormat: pf });
  series.setData(rows);
  const c = wCount(rows), at = (x) => rows[x.i].time;
  const lineOpts = { priceLineVisible: false, lastValueVisible: false, crosshairMarkerVisible: false, priceFormat: pf };
  if (c.piv.length > 1) {                                          // the whole ZigZag, thin
    ch.addLineSeries({ ...lineOpts, color: `rgba(${P.fg},0.35)`, lineWidth: 1 }).setData(c.piv.map((x) => ({ time: at(x), value: x.p })));
  }
  if (c.imp) {
    const imp = c.imp;
    ch.addLineSeries({ ...lineOpts, color: P.blue, lineWidth: 2 }).setData(imp.q.map((x) => ({ time: at(x), value: x.p })));
    const z50 = wFibPx(imp, 0.5), z618 = wFibPx(imp, 0.618), fill = `rgba(${hexRgb(P.gold)},0.3)`, none = "rgba(0,0,0,0)";
    const zone = ch.addBaselineSeries({ ...lineOpts, baseValue: { type: "price", price: z50 }, topLineColor: none, bottomLineColor: none,
      topFillColor1: fill, topFillColor2: fill, bottomFillColor1: fill, bottomFillColor2: fill, lineWidth: 1 });
    zone.setData(rows.slice(imp.q[5].i).map((r) => ({ time: r.time, value: z618 })));
    W_FIB.forEach((r) => series.createPriceLine({ price: wFibPx(imp, r), color: P.gold, lineWidth: 1, lineStyle: 2, axisLabelVisible: true,
      title: wPct(r) + "%" }));
    series.createPriceLine({ price: imp.q[0].p, color: P.down, lineWidth: 2, lineStyle: 2, axisLabelVisible: true, title: t("w_cancel") });
  }
  series.setMarkers(c.labels.map((x) => ({ time: at(x), position: x.type === "H" ? "aboveBar" : "belowBar", shape: "circle", size: 0.6,
    color: x.imp ? P.blue : P.muted, text: x.txt })));
  // empty space right of the last candle: the level titles sit there instead of over the newest waves
  ch.timeScale().setVisibleLogicalRange({ from: 0, to: rows.length - 1 + Math.round(rows.length * 0.45) });
  $("w-text").innerHTML = wText(c, rows[rows.length - 1].close).map((l) => `<span>${esc(l)}</span>`).join("");
}

/* ---------- Liquidation map (estimate): where leveraged positions opened in the window would be liquidated ---------- */
const LQ_WIN = { "12h": ["5m", 144], "24h": ["15m", 96], "48h": ["15m", 192], "3d": ["30m", 144], "1w": ["1h", 168], "2w": ["2h", 168] };
const LQ_LEV = [[10, 0.3], [25, 0.3], [50, 0.25], [100, 0.15]];     // assumed leverage mix (share of volume)
const LQ = { raf: 0, k: {} };

async function lqLoad(sym, win) {
  const [tf, n] = LQ_WIN[win], key = sym + "|" + win, c = LQ.k[key];
  if (c && Date.now() - c.at < 60 * 1000) return c.rows;
  const hosts = [...new Set([S.host, "https://api.binance.com", "https://data-api.binance.vision"].filter(Boolean))];
  for (const host of hosts) {
    try {
      const r = await fetch(`${host}/api/v3/klines?symbol=${sym}&interval=${tf}&limit=${n}`);
      if (!r.ok) continue;
      const rows = (await r.json()).map((k) => ({ t: k[0], o: +k[1], h: +k[2], l: +k[3], c: +k[4], v: +k[7] }));
      LQ.k[key] = { at: Date.now(), rows };
      return rows;
    } catch (e) { /* next host */ }
  }
  return [];
}

/** Bins of estimated liquidation volume: each candle's volume opens longs and shorts at its typical price with the leverage
 *  mix above; a level is dropped once a later candle trades through it (already liquidated). */
function lqHeat(rows, lo, hi, nb) {
  const up = new Float64Array(nb), dn = new Float64Array(nb), bw = (hi - lo) / nb;
  const sufHi = [], sufLo = [];                                   // max high / min low after candle i
  let mh = -Infinity, ml = Infinity;
  for (let i = rows.length - 1; i >= 0; i--) { sufHi[i] = mh; sufLo[i] = ml; mh = Math.max(mh, rows[i].h); ml = Math.min(ml, rows[i].l); }
  rows.forEach((r, i) => {
    const p = (r.h + r.l + r.c) / 3;
    for (const [L, w] of LQ_LEV) {
      const ls = p * (1 - 1 / L + 0.004), ss = p * (1 + 1 / L - 0.004), v = (r.v * w) / 2;
      if (ls < sufLo[i] || i === rows.length - 1) { const b = Math.floor((ls - lo) / bw); if (b >= 0 && b < nb && ls < rows[rows.length - 1].l) dn[b] += v; }
      if (ss > sufHi[i] || i === rows.length - 1) { const b = Math.floor((ss - lo) / bw); if (b >= 0 && b < nb && ss > rows[rows.length - 1].h) up[b] += v; }
    }
  });
  return { up, dn, bw };
}

function renderLiq() {
  liveOpen(); liveRender(true);
  if (!S.lqCoin || !S.bySym[S.lqCoin]) S.lqCoin = S.bySym.BTCUSDT ? "BTCUSDT" : S.data.symbols[0].symbol;
  if (!LQ_WIN[S.lqWin]) S.lqWin = "24h";
  $("lq-title").textContent = t("lq_title");
  $("lq-note").textContent = t("lq_note");
  const opts = S.data.symbols.slice().sort((a, b) => (a.coin === "BTC" ? -1 : b.coin === "BTC" ? 1 : a.coin < b.coin ? -1 : 1));
  const sel = $("lq-coin");
  if (sel.dataset.n !== String(opts.length)) {
    sel.innerHTML = opts.map((s) => `<option value="${esc(s.symbol)}">${esc(s.coin)}</option>`).join("");
    sel.dataset.n = String(opts.length);
  }
  sel.value = S.lqCoin;
  $("lq-win").innerHTML = Object.keys(LQ_WIN).map((w) => `<button type="button" data-lqw="${w}" class="${w === S.lqWin ? "on" : ""}">${esc(t("lqw_" + w))}</button>`).join("");
  const key = S.lqCoin + "|" + S.lqWin + "|" + S.lang;
  if (key !== S.lqKey) drawLiq(key);
}

async function drawLiq(key) {
  S.lqKey = key;
  cancelAnimationFrame(LQ.raf);
  const sym = S.lqCoin, win = S.lqWin;
  $("lq-info").innerHTML = `<span class="muted">${esc(t("lq_load"))}</span>`;
  const rows = await lqLoad(sym, win);
  if (S.lqKey !== key || S.tab !== "liq") return;
  const el = $("lq-cv");
  if (!rows.length) { $("lq-info").textContent = t("lq_nodata"); return; }
  const last = rows[rows.length - 1].c;
  const pmin = Math.min(...rows.map((r) => r.l)), pmax = Math.max(...rows.map((r) => r.h));
  const lo = Math.min(pmin, last * 0.955) * 0.995, hi = Math.max(pmax, last * 1.045) * 1.005;
  const NB = 90, heat = lqHeat(rows, lo, hi, NB), mx = Math.max(...heat.up, ...heat.dn) || 1;
  const big = (arr) => { let b = -1; arr.forEach((v, i) => { if (v > (b < 0 ? 0 : arr[b])) b = i; }); return b < 0 ? null : lo + (b + 0.5) * heat.bw; };
  const topUp = big(heat.up), topDn = big(heat.dn);
  const pc = (p) => (p >= last ? "+" : "−") + Math.abs((p / last - 1) * 100).toFixed(1) + "%";
  // nearest big cluster on each side (at least half of that side's peak); pull = size / distance
  const near = (arr, above) => {
    const pk = Math.max(...arr); if (!pk) return null;
    let best = null;
    arr.forEach((v, i) => {
      if (v < pk * 0.5) return;
      const p = lo + (i + 0.5) * heat.bw, d = Math.abs(p / last - 1);
      if ((above ? p > last : p < last) && (!best || d < best.d)) best = { p, d, v };
    });
    return best;
  };
  const nU = near(heat.up, true), nD = near(heat.dn, false);
  const pull = (x) => (x ? x.v / Math.max(x.d, 0.002) : 0), pu = pull(nU), pd = pull(nD);
  let mag;
  if (!nU && !nD) mag = `<div class="lqmag">${esc(t("lq_mag_none"))}</div>`;
  else {
    const dir = pu > pd * 1.3 ? "up" : pd > pu * 1.3 ? "dn" : "eq", x = dir === "up" ? nU : nD;
    mag = dir === "eq"
      ? `<div class="lqmag eq">⚖️ ${esc(t("lq_mag_eq", { a: nU ? fmt(nU.p) : "—", b: nD ? fmt(nD.p) : "—" }))}</div>`
      : `<div class="lqmag ${dir}">${dir === "up" ? "🧲⬆" : "🧲⬇"} ${esc(t(dir === "up" ? "lq_mag_go_up" : "lq_mag_go_dn", { p: fmt(x.p), pc: pc(x.p) }))}</div>`;
  }
  lqPulse(sym, key);
  lqAcc(sym, key);
  $("lq-info").innerHTML = mag + `<div class="lqrow up"><span>${esc(t("lq_above"))}</span><b>${topUp ? fmt(topUp) + " · " + pc(topUp) : "—"}</b></div>
    <div class="lqrow dn"><span>${esc(t("lq_below"))}</span><b>${topDn ? fmt(topDn) + " · " + pc(topDn) : "—"}</b></div>`;
  const box = el.parentElement, dpr = Math.min(2, window.devicePixelRatio || 1);
  const W = box.clientWidth || 340, H = Math.round(Math.min(560, Math.max(380, W * 1.15)));
  el.width = W * dpr; el.height = H * dpr; el.style.height = H + "px";
  const g = el.getContext("2d"), AX = 64, CW = W - AX, Y = (p) => 10 + ((hi - p) * (H - 34)) / (hi - lo);
  const lev = [100, 50, 25];
  const mono = "ui-monospace, SFMono-Regular, Menlo, monospace";
  const t0 = performance.now();
  function frame(now) {
    const k = Math.min(1, (now - t0) / 900), e = 1 - Math.pow(1 - k, 3);
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    const bg = g.createLinearGradient(0, 0, 0, H); bg.addColorStop(0, "#070b1d"); bg.addColorStop(1, "#120a2a");
    g.fillStyle = bg; g.fillRect(0, 0, W, H);
    g.strokeStyle = "rgba(120,110,255,0.09)"; g.lineWidth = 1;     // grid
    for (let i = 1; i < 8; i++) { const y = (i * H) / 8; g.beginPath(); g.moveTo(0, y); g.lineTo(CW, y); g.stroke(); }
    for (let i = 1; i < 6; i++) { const x = (i * CW) / 6; g.beginPath(); g.moveTo(x, 0); g.lineTo(x, H - 24); g.stroke(); }
    // heat bars from the right edge: shorts' liquidations above (red), longs' below (green)
    g.globalCompositeOperation = "lighter";
    const bh = Math.max(2, ((H - 34) / NB) * 0.85);
    for (let b = 0; b < NB; b++) {
      const p = lo + (b + 0.5) * heat.bw, y = Y(p);
      for (const [arr, col] of [[heat.up, "255,60,110"], [heat.dn, "60,255,150"]]) {
        const v = arr[b] / mx; if (v < 0.02) continue;
        const len = CW * 0.55 * v * e;
        const gr = g.createLinearGradient(CW - len, 0, CW, 0);
        gr.addColorStop(0, `rgba(${col},0)`); gr.addColorStop(1, `rgba(${col},${0.25 + 0.6 * v})`);
        g.fillStyle = gr; g.fillRect(CW - len, y - bh / 2, len, bh);
      }
    }
    g.globalCompositeOperation = "source-over";
    // candles
    const n = rows.length, cw = CW * 0.62 / n;
    rows.forEach((r, i) => {
      const x = (i + 0.5) * cw, upc = r.c >= r.o, col = upc ? "#3dffa0" : "#ff4d7d";
      g.strokeStyle = col; g.fillStyle = col; g.lineWidth = 1;
      g.beginPath(); g.moveTo(x, Y(r.h)); g.lineTo(x, Y(r.l)); g.stroke();
      const y1 = Y(Math.max(r.o, r.c)), y2 = Y(Math.min(r.o, r.c));
      g.fillRect(x - Math.max(0.6, cw * 0.32), y1, Math.max(1.2, cw * 0.64), Math.max(1, y2 - y1));
    });
    // leverage lines from the current price, with neon chips
    g.font = `800 11px ${mono}`;
    for (const L of lev) for (const s of [1, -1]) {
      const p = last * (1 + s * (1 / L - 0.004)), y = Y(p), col = s > 0 ? "#ff4d7d" : "#3dffa0";
      g.setLineDash(L === 100 ? [] : [5, 4]); g.strokeStyle = col; g.globalAlpha = 0.75; g.lineWidth = L === 100 ? 1.6 : 1;
      g.shadowColor = col; g.shadowBlur = 8; g.beginPath(); g.moveTo(0, y); g.lineTo(CW, y); g.stroke();
      g.setLineDash([]); g.globalAlpha = 1; g.shadowBlur = 0;
      const tx = "x" + L; g.fillStyle = col; g.fillRect(CW - 36, y - 8, 34, 16); g.fillStyle = "#06101a"; g.fillText(tx, CW - 33, y + 4);
      g.fillStyle = col; g.fillText(fmtNum(p), CW + 4, y + 4);
    }
    // current price
    const yp = Y(last);
    g.setLineDash([3, 3]); g.strokeStyle = "rgba(255,255,255,0.8)"; g.beginPath(); g.moveTo(0, yp); g.lineTo(CW, yp); g.stroke(); g.setLineDash([]);
    g.fillStyle = "#fff"; g.fillRect(CW, yp - 9, AX, 18); g.fillStyle = "#070b1d"; g.font = `900 11px ${mono}`; g.fillText(fmtNum(last), CW + 4, yp + 4);
    // strongest clusters
    g.font = `800 11px ${mono}`;
    for (const [p, col, tx] of [[topUp, "#ff4d7d", t("lq_mag_up")], [topDn, "#3dffa0", t("lq_mag_dn")]]) {
      if (!p) continue;
      const y = Y(p); g.fillStyle = col; g.shadowColor = col; g.shadowBlur = 12;
      g.beginPath(); g.arc(CW - 4, y, 4 + Math.sin(now / 250) * 1.2, 0, Math.PI * 2); g.fill(); g.shadowBlur = 0;
      g.fillText(tx, Math.max(4, CW * 0.38), y - 6);
    }
    g.fillStyle = "rgba(200,210,255,0.55)"; g.font = `600 10px ${mono}`;
    const dl = (ms) => { const d = new Date(ms); return String(d.getDate()).padStart(2, "0") + "." + String(d.getMonth() + 1).padStart(2, "0") + " " + String(d.getHours()).padStart(2, "0") + ":" + String(d.getMinutes()).padStart(2, "0"); };
    g.fillText(dl(rows[0].t), 4, H - 8); g.fillText(dl(rows[n - 1].t), Math.max(4, n * cw - 70), H - 8);
  }
  const step = (now) => { if (!el.isConnected || S.tab !== "liq" || S.lqKey !== key || document.hidden) return; frame(now); LQ.raf = requestAnimationFrame(step); };
  frame(performance.now());
  LQ.raf = requestAnimationFrame(step);
}

/** Futures pulse for the coin (Binance USDT-M public data): funding, open interest and its 24h change, crowd and top-trader
 *  long share, taker buy/sell in the last hour. Hidden when the coin has no USDT perpetual. */
async function lqPulse(sym, key) {
  const box = $("lq-pulse");
  const c = LQ.p && LQ.p[sym];
  let d = c && Date.now() - c.at < 60 * 1000 ? c.d : null;
  if (!d) {
    const H = "https://fapi.binance.com", q = `symbol=${sym}&period=1h`;
    try {
      const js = await Promise.all([`/fapi/v1/premiumIndex?symbol=${sym}`, `/futures/data/openInterestHist?${q}&limit=25`,
        `/futures/data/globalLongShortAccountRatio?${q}&limit=1`, `/futures/data/topLongShortPositionRatio?${q}&limit=1`,
        `/futures/data/takerlongshortRatio?${q}&limit=1`].map((u) => fetch(H + u).then((r) => (r.ok ? r.json() : null))));
      const [pr, oi, ls, top, tk] = js;
      if (!pr || !oi || !oi.length) throw 0;
      d = { f: +pr.lastFundingRate, oi: +oi[oi.length - 1].sumOpenInterestValue, oi0: +oi[0].sumOpenInterestValue,
        ls: ls && ls[0] ? +ls[0].longAccount : null, top: top && top[0] ? +top[0].longAccount : null, tk: tk && tk[0] ? +tk[0].buySellRatio : null };
      LQ.p = LQ.p || {}; LQ.p[sym] = { at: Date.now(), d };
    } catch (e) { d = null; }
  }
  if (S.lqKey !== key) return;
  if (!d) { box.hidden = true; return; }
  const money = (v) => "$" + (v >= 1e9 ? (v / 1e9).toFixed(2) + "B" : v >= 1e6 ? (v / 1e6).toFixed(1) + "M" : Math.round(v / 1e3) + "K");
  const sg = (v, k = 2) => (v >= 0 ? "+" : "−") + Math.abs(v).toFixed(k);
  const ch = d.oi0 ? (d.oi / d.oi0 - 1) * 100 : 0, fp = d.f * 100;
  const cls = (v) => (v > 0 ? "up" : v < 0 ? "dn" : "");
  const cell = (lab, val, c2, sub) => `<div class="pc"><span>${esc(lab)}</span><b class="${c2 || ""}">${esc(val)}</b>${sub ? `<i>${esc(sub)}</i>` : ""}</div>`;
  let crowd = "";
  if (d.ls != null) {
    const L = d.ls * 100;
    crowd = L >= 60 ? t("lqp_crowd_long", { n: L.toFixed(0) }) : L <= 40 ? t("lqp_crowd_short", { n: (100 - L).toFixed(0) }) : t("lqp_crowd_mid");
  }
  box.innerHTML = `<div class="pk">${esc(t("lqp_title"))}</div><div class="pgrid">
    ${cell(t("lqp_fund"), sg(fp, 4) + "%", cls(fp), t("lqp_fund_sub"))}
    ${cell(t("lqp_oi"), money(d.oi), "", sg(ch, 1) + "% " + t("lqp_24h"))}
    ${d.ls != null ? cell(t("lqp_ls"), (d.ls * 100).toFixed(0) + "% / " + (100 - d.ls * 100).toFixed(0) + "%", "", t("lqp_ls_sub")) : ""}
    ${d.top != null ? cell(t("lqp_top"), (d.top * 100).toFixed(0) + "% " + t("lqp_long"), "", t("lqp_top_sub")) : ""}
    ${d.tk != null ? cell(t("lqp_taker"), d.tk.toFixed(2), d.tk > 1 ? "up" : "dn", t(d.tk > 1 ? "lqp_buy" : "lqp_sell")) : ""}
    </div>${crowd ? `<p class="pcrowd">${esc(crowd)}</p>` : ""}`;
  box.hidden = false;
}

const BT = { at: 0, d: null };
async function btLoad() {
  if (Date.now() - BT.at > 10 * 60 * 1000) {
    try { const r = await fetch("magnet_bt.json?" + Date.now()); BT.d = r.ok ? await r.json() : null; } catch (e) { BT.d = null; }
    BT.at = Date.now();
  }
  return BT.d;
}
const btLine = (b) => (b ? `<p class="btline ${b.pass ? "pass" : "fail"}">${b.pass ? "✅" : "⚠️"} ${esc(t("lqa_bt", { n: (b.records || 0).toLocaleString("ru-RU"), e: (b.oos.edge >= 0 ? "+" : "−") + Math.abs(b.oos.edge).toFixed(1), r: t(b.pass ? "lqa_bt_pass" : "lqa_bt_fail") }))}</p>` : "");

/** Magnet track record (site/magnet.json, written hourly by magnet.py): how often price reached the called cluster
 *  within 24h, next to how often the cluster on the other side was reached (baseline). */
async function lqAcc(sym, key) {
  const box = $("lq-acc");
  if (!LQ.acc || Date.now() - LQ.acc.at > 5 * 60 * 1000) {
    try { const r = await fetch("magnet.json?" + Date.now()); LQ.acc = { at: Date.now(), d: r.ok ? await r.json() : null }; }
    catch (e) { LQ.acc = { at: Date.now(), d: null }; }
  }
  if (S.lqKey !== key) return;
  const d = LQ.acc.d;
  if (!d) { box.hidden = true; return; }
  const pct = (a, b) => (b ? Math.round((a / b) * 100) + "%" : "—");
  const coin = sym.replace("USDT", ""), c = d.coins && d.coins[coin];
  let body;
  if (!d.resolved) body = `<p class="accnote">${esc(t("lqa_wait", { n: d.open || 0 }))}</p>`;
  else {
    const worse = d.base_n && d.hits / d.resolved < d.base_hits / d.base_n;
    body = `<div class="accbig"><b class="${worse ? "dn" : ""}">${pct(d.hits, d.resolved)}</b><span>${esc(t("lqa_hits", { h: d.hits, n: d.resolved }))}</span></div>`
      + (d.base_n ? `<p class="accnote">${esc(t("lqa_base", { p: pct(d.base_hits, d.base_n) }))}</p>` : "")
      + (c ? `<p class="accnote">${esc(t("lqa_coin", { c: coin, p: pct(c.hits, c.n), h: c.hits, n: c.n }))}</p>` : "")
      + `<p class="accnote muted">${esc(t("lqa_open", { n: d.open || 0 }))}</p>`;
  }
  const bt = await btLoad();
  if (S.lqKey !== key) return;
  box.innerHTML = `<div class="pk">${esc(t("lqa_title"))}</div>${body}${btLine(bt)}`;
  box.hidden = false;
}

/** "Call of the day" card on the Signals tab: this morning's BTC magnet call (magnet.py) and how the last days went. */
async function dailyCall() {
  const box = $("sig-daily");
  if (!box) return;
  if (!LQ.acc || Date.now() - LQ.acc.at > 5 * 60 * 1000) {
    try { const r = await fetch("magnet.json?" + Date.now()); LQ.acc = { at: Date.now(), d: r.ok ? await r.json() : null }; }
    catch (e) { LQ.acc = { at: Date.now(), d: null }; }
  }
  const d = LQ.acc.d, list = d && d.daily;
  if (!list || !list.length) {
    box.innerHTML = `<div class="dcall"><div class="dct">${esc(t("dc_title"))}</div><p class="dcs">${esc(t("dc_first"))}</p></div>`;
    $("td-daily").textContent = "🧲 " + t("dc_first");
    return;
  }
  const bt = await btLoad();
  const x = list[0], money = (v) => "$" + Math.round(v).toLocaleString("en-US");
  $("td-daily").innerHTML = x.dir === "eq" ? `⚖️ ${esc(t("td_eq"))}` : `🧲 ${esc(t(x.dir === "up" ? "td_up" : "td_dn", { p: money(x.target) }))}`
    + ({ hit: " ✅", miss: " ❌" }[x.status] || "") + (bt && !bt.pass ? ` <em>${esc(t("td_exp"))}</em>` : "");
  const head = x.dir === "eq" ? t("dc_eq") : t(x.dir === "up" ? "dc_up" : "dc_dn", { p: money(x.target), pc: ((x.target / x.price - 1) * 100).toFixed(1) });
  const st = { open: ["⏳", t("dc_open")], hit: ["✅", t("dc_hit")], miss: ["❌", t("dc_miss")], none: ["⚖️", t("dc_none")] }[x.status] || ["", ""];
  const dots = list.slice(0, 10).reverse().map((y) => `<i class="dd ${y.status}" title="${esc(y.date)}"></i>`).join("");
  const score = d.daily_n ? t("dc_score", { h: d.daily_hits, n: d.daily_n }) : "";
  box.innerHTML = `<div class="dcall ${x.dir}"><div class="dct">${esc(t("dc_title"))} · ${esc(x.date.slice(8, 10) + "." + x.date.slice(5, 7))}</div>
    <div class="dch">${x.dir === "up" ? "🧲⬆" : x.dir === "dn" ? "🧲⬇" : "⚖️"} ${esc(head)}</div>
    <div class="dcs">${esc(t("dc_from", { p: money(x.price) }))} · ${st[0]} ${esc(st[1])}</div>
    <div class="dcf"><span class="dots">${dots}</span><span>${esc(score)}</span></div>
    ${bt && !bt.pass ? `<p class="gmn">${esc(t("dc_exp"))}</p>` : ""}<a class="dcl" href="#liq">${esc(t("dc_more"))}</a></div>`;
}

/* ---------- Live liquidations + whale trades (Binance USDS-M public stream, /market route) ---------- */
const LW = { ws: null, t0: 0, L: 0, Ln: 0, Sh: 0, Shn: 0, rows: [], dirty: true, tick: 0, retry: 0 };
function liveOpen() {
  if (LW.ws && LW.ws.readyState <= 1) return;
  if (!LW.t0) LW.t0 = Date.now();
  try {
    const w = new WebSocket("wss://fstream.binance.com/market/stream?streams=!forceOrder@arr/btcusdt@aggTrade/ethusdt@aggTrade");
    LW.ws = w;
    w.onmessage = (e) => {
      let m; try { m = JSON.parse(e.data); } catch (x) { return; }
      const d = m.data || {};
      if (m.stream && m.stream.indexOf("forceOrder") >= 0 && d.o) {
        const o = d.o, v = +o.ap * +o.z, longGone = o.S === "SELL";
        if (!(v > 0)) return;
        if (longGone) { LW.L += v; LW.Ln++; } else { LW.Sh += v; LW.Shn++; }
        if (v >= 1000) LW.rows.unshift({ k: "liq", s: o.s.replace(/USDT$|_PERP$|USD$/, ""), long: longGone, v, t: o.T || Date.now() });
      } else if (d.e === "aggTrade") {
        const v = +d.p * +d.q;
        if (v >= 1e6) LW.rows.unshift({ k: "whale", s: d.s.replace("USDT", ""), buy: !d.m, v, t: d.T || Date.now() });
      } else return;
      LW.rows.length = Math.min(LW.rows.length, 14);
      LW.dirty = true;
    };
    w.onclose = () => { LW.ws = null; if (S.tab === "liq" && LW.retry < 5) { LW.retry++; setTimeout(liveOpen, 3000); } };
  } catch (e) { LW.ws = null; }
  if (!LW.tick) LW.tick = setInterval(liveRender, 600);
}
function liveClose() {
  if (LW.ws) { const w = LW.ws; LW.ws = null; LW.retry = 9; try { w.close(); } catch (e) { /* */ } }
  if (LW.tick) { clearInterval(LW.tick); LW.tick = 0; }
}
function liveRender(force) {
  const box = $("lq-live");
  if (!box || (!LW.dirty && !force && box.dataset.on)) { if (box) { const tm = box.querySelector(".lvt"); if (tm) tm.textContent = liveAgo(); } return; }
  LW.dirty = false;
  const money = (v) => "$" + (v >= 1e6 ? (v / 1e6).toFixed(2) + "M" : v >= 1e3 ? (v / 1e3).toFixed(1) + "K" : Math.round(v));
  const tot = LW.L + LW.Sh, lp = tot ? Math.round((LW.L / tot) * 100) : 50;
  const hm = (t) => { const d = new Date(t); return String(d.getHours()).padStart(2, "0") + ":" + String(d.getMinutes()).padStart(2, "0") + ":" + String(d.getSeconds()).padStart(2, "0"); };
  const rows = LW.rows.map((r, i) => r.k === "whale"
    ? `<div class="lvr whale ${r.buy ? "up" : "dn"}${i === 0 ? " new" : ""}"><span class="lvtm">${hm(r.t)}</span><b>🐋 ${esc(r.s)}</b><span>${esc(t(r.buy ? "lv_wbuy" : "lv_wsell"))}</span><b class="lvv">${money(r.v)}</b></div>`
    : `<div class="lvr ${r.long ? "dn" : "up"}${r.v >= 1e5 ? " big" : ""}${i === 0 ? " new" : ""}"><span class="lvtm">${hm(r.t)}</span><b>${r.v >= 1e5 ? "💥 " : ""}${esc(r.s)}</b><span>${esc(t(r.long ? "lv_long" : "lv_short"))}</span><b class="lvv">${money(r.v)}</b></div>`).join("");
  box.innerHTML = `<div class="lvh"><span class="lvdot"></span><b>${esc(t("lv_title"))}</b><span class="lvt">${liveAgo()}</span></div>
    <div class="lvsum"><div class="dn"><span>${esc(t("lv_longs"))}</span><b>${money(LW.L)}</b><i>${LW.Ln}</i></div>
      <div class="up"><span>${esc(t("lv_shorts"))}</span><b>${money(LW.Sh)}</b><i>${LW.Shn}</i></div></div>
    <div class="lvbar"><i style="width:${lp}%"></i></div>
    <div class="lvlist">${rows || `<p class="accnote muted">${esc(t("lv_wait"))}</p>`}</div>
    <p class="lvnote">${esc(t("lv_note"))}</p>`;
  box.dataset.on = "1";
}
function liveAgo() { const m = Math.floor((Date.now() - LW.t0) / 60000); return t("lv_since", { m: m < 1 ? "<1" : m }); }

/* ---------- Game: "beat the bot" — guess BTC up/down by 20:00 (19:00 UTC); stored on this device only ---------- */
const GM = { busy: false };
const gmLoad = () => { try { return JSON.parse(storeGet("meller_game") || "") || { hist: [] }; } catch (e) { return { hist: [] }; } };
const gmSave = (g) => storeSet("meller_game", JSON.stringify(g));
const gmToday = () => new Date().toISOString().slice(0, 10);
const gmClose = (d) => Date.parse(d + "T19:00:00Z");
async function gmPrice() {
  for (const h of [S.host, "https://data-api.binance.vision", "https://api.binance.com"].filter(Boolean)) {
    try { const r = await fetch(h + "/api/v3/ticker/price?symbol=BTCUSDT"); if (r.ok) return +(await r.json()).price; } catch (e) { /* next */ }
  }
  return null;
}
async function gmClosePrice(d) {      // close of the 18:00 UTC 1h candle = BTC at 19:00 UTC
  for (const h of [S.host, "https://data-api.binance.vision", "https://api.binance.com"].filter(Boolean)) {
    try { const r = await fetch(`${h}/api/v3/klines?symbol=BTCUSDT&interval=1h&startTime=${gmClose(d) - 3600000}&limit=1`); if (r.ok) { const k = await r.json(); if (k[0]) return +k[0][4]; } } catch (e) { /* next */ }
  }
  return null;
}
async function gmResolve(g) {
  let ch = false;
  for (const h of g.hist) {
    if (h.res != null || Date.now() < gmClose(h.date) + 5 * 60000) continue;
    const c = await gmClosePrice(h.date); if (!c) continue;
    h.close = c; h.res = (c > h.price) === (h.dir === "up"); ch = true;
  }
  if (ch) gmSave(g);
}
async function gameCard() {
  const box = $("sig-game"); if (!box) return;
  const g = gmLoad();
  if (!GM.busy) { GM.busy = true; await gmResolve(g); GM.busy = false; }
  const today = gmToday(), mine = g.hist.find((h) => h.date === today), open = Date.now() < gmClose(today);
  const daily = (LQ.acc && LQ.acc.d && LQ.acc.d.daily) || [];
  const botRes = (h) => { const b = daily.find((x) => x.date === h.date); if (!b || b.dir === "eq" || h.close == null) return null; return (h.close > b.price) === (b.dir === "up"); };
  const done = g.hist.filter((h) => h.res != null), you = done.filter((h) => h.res).length;
  const vs = done.filter((h) => botRes(h) != null), bot = vs.filter((h) => botRes(h)).length;
  let streak = 0; for (let i = done.length - 1; i >= 0 && done[i].res; i--) streak++;
  const money = (v) => "$" + Math.round(v).toLocaleString("en-US");
  let body;
  if (!mine && open) body = `<p class="gmq">${esc(t("gm_q"))}</p><div class="gmb"><button type="button" data-gm="up">⬆ ${esc(t("gm_up"))}</button><button type="button" data-gm="dn">⬇ ${esc(t("gm_dn"))}</button></div>`;
  else if (!mine) body = `<p class="gmq">${esc(t("gm_late"))}</p>`;
  else if (mine.res == null) body = `<p class="gmq">${esc(t("gm_wait", { d: t(mine.dir === "up" ? "gm_up" : "gm_dn"), p: money(mine.price) }))}</p>`;
  else body = `<p class="gmq">${mine.res ? "✅" : "❌"} ${esc(t(mine.res ? "gm_win" : "gm_lose", { p: money(mine.price), c: money(mine.close) }))}</p>`;
  const dots = done.slice(-10).map((h) => `<i class="dd ${h.res ? "hit" : "miss"}"></i>`).join("");
  box.innerHTML = `<div class="game"><div class="dct">🎮 ${esc(t("gm_title"))}</div>${body}
    <div class="gms"><span>${esc(t("gm_you"))}: <b>${you}/${done.length}</b></span><span>${esc(t("gm_bot"))}: <b>${vs.length ? bot + "/" + vs.length : "—"}</b></span><span>🔥 ${esc(t("gm_streak"))}: <b>${streak}</b></span></div>
    ${dots ? `<div class="dots">${dots}</div>` : ""}<p class="gmn">${esc(t("gm_note"))}</p></div>`;
}
document.addEventListener("click", async (e) => {
  const b = e.target.closest("button[data-gm]"); if (!b) return;
  b.disabled = true;
  const p = await gmPrice(), g = gmLoad(), today = gmToday();
  if (!p || g.hist.some((h) => h.date === today) || Date.now() >= gmClose(today)) { gameCard(); return; }
  g.hist.push({ date: today, dir: b.dataset.gm, price: p, t: Date.now() }); g.hist = g.hist.slice(-200); gmSave(g);
  track("game"); gameCard();
});

/* ---------- Risk gauge 0-100 (BTC futures: funding, crowd skew, open interest growth, taker imbalance) ---------- */
const RK = { at: 0, d: null };
async function riskData() {
  if (RK.d && Date.now() - RK.at < 60 * 1000) return RK.d;
  const H = "https://fapi.binance.com", q = "symbol=BTCUSDT&period=1h";
  try {
    const [pr, oi, ls, tk] = await Promise.all([`/fapi/v1/premiumIndex?symbol=BTCUSDT`, `/futures/data/openInterestHist?${q}&limit=25`,
      `/futures/data/globalLongShortAccountRatio?${q}&limit=1`, `/futures/data/takerlongshortRatio?${q}&limit=1`]
      .map((u) => fetch(H + u).then((r) => (r.ok ? r.json() : null))));
    if (!pr || !oi || !oi.length) throw 0;
    const f = +pr.lastFundingRate * 100, ch = (oi[oi.length - 1].sumOpenInterestValue / oi[0].sumOpenInterestValue - 1) * 100;
    const L = ls && ls[0] ? +ls[0].longAccount * 100 : 50, k = tk && tk[0] ? +tk[0].buySellRatio : 1;
    const cl = (v) => Math.max(0, Math.min(100, v));
    const parts = { f: cl(Math.abs(f) / 0.05 * 100), crowd: cl(Math.abs(L - 50) / 25 * 100), oi: cl(Math.abs(ch) / 10 * 100), tk: cl(Math.abs(k - 1) / 0.5 * 100) };
    const score = Math.round(parts.f * 0.3 + parts.crowd * 0.3 + parts.oi * 0.3 + parts.tk * 0.1);
    const side = L >= 55 || f > 0.02 ? "long" : L <= 45 || f < -0.005 ? "short" : "none";
    RK.d = { score, parts, f, ch, L, k, side }; RK.at = Date.now();
  } catch (e) { RK.d = null; }
  return RK.d;
}
const riskZone = (s) => (s < 30 ? "calm" : s < 60 ? "warm" : "hot");
function gaugeSvg(s, w = 220) {
  const a = Math.PI * (1 - s / 100), x = 110 + 82 * Math.cos(a), y = 105 - 82 * Math.sin(a);
  return `<svg viewBox="0 0 220 120" width="${w}" class="rgsvg"><defs><linearGradient id="rgg" x1="0" x2="1"><stop offset="0" stop-color="#3dffa0"/><stop offset=".5" stop-color="#ffd23d"/><stop offset="1" stop-color="#ff3d6e"/></linearGradient>
    <filter id="rgb"><feGaussianBlur stdDeviation="3"/></filter></defs>
    <path d="M18 105 A92 92 0 0 1 202 105" fill="none" stroke="url(#rgg)" stroke-width="14" stroke-linecap="round" opacity=".35" filter="url(#rgb)"/>
    <path d="M18 105 A92 92 0 0 1 202 105" fill="none" stroke="url(#rgg)" stroke-width="10" stroke-linecap="round"/>
    <line x1="110" y1="105" x2="${x.toFixed(1)}" y2="${y.toFixed(1)}" stroke="#fff" stroke-width="4" stroke-linecap="round"/>
    <circle cx="110" cy="105" r="8" fill="#fff"/></svg>`;
}
async function riskCard() {
  const box = $("sig-risk"); if (!box) return;
  const d = await riskData();
  if (!d) { box.innerHTML = ""; $("td-risk").textContent = "🌡 —"; return; }
  $("td-risk").innerHTML = `🌡 <b>${d.score}</b> ${esc(t("rk_" + riskZone(d.score)))}${d.side !== "none" ? " · " + esc(t("td_side_" + d.side)) : ""}`;
  const z = riskZone(d.score), sg = (v, k) => (v >= 0 ? "+" : "−") + Math.abs(v).toFixed(k);
  box.innerHTML = `<div class="risk ${z}"><div class="dct">🌡 ${esc(t("rk_title"))}</div>
    <div class="rkrow">${gaugeSvg(d.score, 150)}<div><b class="rkn">${d.score}</b><span class="rkz">${esc(t("rk_" + z))}</span>
    <p class="rks">${esc(t("rk_side_" + d.side))}</p></div></div>
    <div class="rkp"><span>${esc(t("lqp_fund"))} <b>${sg(d.f, 4)}%</b></span><span>${esc(t("rk_crowd"))} <b>${Math.round(d.L)}% ${esc(t("lqp_long"))}</b></span><span>OI 24h <b>${sg(d.ch, 1)}%</b></span></div>
    <p class="gmn">${esc(t("rk_note"))}</p></div>`;
}

/* ---------- Live carry check (the only strategy that passed): paper equity from data/carry_live.json ---------- */
const CY = { at: 0, d: null };
async function carryLoad() {
  if (CY.d && Date.now() - CY.at < 10 * 60 * 1000) return CY.d;
  try {
    const r = await fetch("https://raw.githubusercontent.com/alex198514/meller-bot-engine/main/data/carry_live.json?" + Math.floor(Date.now() / 600000));
    CY.d = r.ok ? await r.json() : null;
  } catch (e) { CY.d = null; }
  CY.at = Date.now();
  return CY.d;
}
async function carryCard() {
  const box = $("sig-carry"), row = $("td-carry");
  if (!box || !row) return;
  const d = await carryLoad();
  if (!d || !d.eq || !d.eq.length) { row.textContent = "🌱 —"; box.innerHTML = ""; return; }
  const eq = d.eq, last = eq[eq.length - 1].eq, tot = (last - 1) * 100;
  const decide = new Date("2027-01-11T00:00:00Z"), left = Math.max(0, Math.ceil((decide - Date.now()) / 86400000));
  const wk = d.weeks || [], sg = (v, k = 2) => (v >= 0 ? "+" : "−") + Math.abs(v).toFixed(k) + "%";
  const open = wk.length && wk[wk.length - 1].ret_pct == null ? wk[wk.length - 1] : null;
  const openRet = open ? (last / open.eq_start - 1) * 100 : null;
  const weeksN = Math.max(1, Math.round((new Date(d.last_day) - new Date(d.start)) / 604800000));
  row.innerHTML = `🌱 ${esc(t("cy_row", { r: sg(tot), w: weeksN }))} · ${esc(t("cy_left", { n: left }))}`;
  const W = 300, H = 90, ys = eq.map((x) => x.eq), mn = Math.min(1, ...ys), mx = Math.max(1, ...ys), pad = (mx - mn) * 0.15 || 0.002;
  const X = (i) => (i / Math.max(1, eq.length - 1)) * W, Y = (v) => H - ((v - (mn - pad)) / (mx - mn + 2 * pad)) * H;
  const pts = ys.map((v, i) => `${X(i).toFixed(1)},${Y(v).toFixed(1)}`).join(" ");
  const col = tot >= 0 ? "#3dffa0" : "#ff5a7d";
  const bars = wk.map((w) => { const r = w.ret_pct != null ? w.ret_pct : openRet; const done = w.ret_pct != null;
    return `<div class="cyw"><span class="${r >= 0 ? "u" : "d"}">${r == null ? "—" : sg(r)}</span><i style="height:${Math.min(100, Math.abs(r || 0) * 60 + 4).toFixed(0)}%;background:${r >= 0 ? "#3dffa0" : "#ff5a7d"};opacity:${done ? 1 : 0.5}"></i><em>${esc(w.from.slice(8, 10) + "." + w.from.slice(5, 7))}${done ? "" : " ⏳"}</em></div>`; }).join("");
  box.innerHTML = `<div class="carry"><div class="dct">🌱 ${esc(t("cy_title"))}</div>
    <div class="cyn ${tot >= 0 ? "u" : "d"}">${sg(tot)}</div><p class="dcs">${esc(t("cy_sub", { s: d.start.slice(8, 10) + "." + d.start.slice(5, 7), w: weeksN }))}</p>
    <svg viewBox="0 0 ${W} ${H}" class="cysvg" preserveAspectRatio="none"><line x1="0" x2="${W}" y1="${Y(1).toFixed(1)}" y2="${Y(1).toFixed(1)}" stroke="rgba(255,255,255,.25)" stroke-dasharray="4 4"/>
      <polyline points="${pts}" fill="none" stroke="${col}" stroke-width="2.4" stroke-linejoin="round" vector-effect="non-scaling-stroke"/></svg>
    <div class="cyweeks">${bars}</div>
    <p class="gmn">${esc(t("cy_rule"))}</p><p class="gmn">${esc(t("cy_what"))}</p></div>`;
}

/* ---------- Market twin: the 10 past BTC moments whose last 48 hours looked most like now, and what came next ---------- */
const TW = { at: 0, d: null };
async function twinData() {
  if (TW.d && Date.now() - TW.at < 15 * 60 * 1000) return TW.d;
  let rows = [], end = Date.now();
  for (let k = 0; k < 6; k++) {
    let got = null;
    for (const h of [S.host, "https://data-api.binance.vision", "https://api.binance.com"].filter(Boolean)) {
      try { const r = await fetch(`${h}/api/v3/klines?symbol=BTCUSDT&interval=1h&limit=1000&endTime=${end}`); if (r.ok) { got = await r.json(); break; } } catch (e) { /* next */ }
    }
    if (!got || !got.length) break;
    rows = got.concat(rows); end = got[0][0] - 1;
  }
  if (rows.length < 1500) return null;
  const C = rows.map((k) => Math.log(+k[4])), T = rows.map((k) => k[0]), n = C.length - 1, L = 48, F = 24;
  const z = (a) => { const m = a.reduce((s, v) => s + v, 0) / a.length, sd = Math.sqrt(a.reduce((s, v) => s + (v - m) ** 2, 0) / a.length) || 1; return a.map((v) => (v - m) / sd); };
  const cur = z(C.slice(n - L, n + 1)), cand = [];
  for (let i = L; i + F <= n - 72; i++) {
    const w = z(C.slice(i - L, i + 1)); let s = 0;
    for (let j = 0; j <= L; j++) s += (w[j] - cur[j]) ** 2;
    cand.push([s, i]);
  }
  cand.sort((a, b) => a[0] - b[0]);
  const pick = [];
  for (const [s, i] of cand) { if (pick.every((p) => Math.abs(p.i - i) >= 24)) pick.push({ i, s }); if (pick.length === 10) break; }
  const an = pick.map((p) => ({ t: T[p.i], fut: Array.from({ length: F + 1 }, (_, k) => (Math.exp(C[p.i + k] - C[p.i]) - 1) * 100),
    past: Array.from({ length: L + 1 }, (_, k) => (Math.exp(C[p.i - L + k] - C[p.i]) - 1) * 100) }));
  const ends = an.map((a) => a.fut[F]).sort((a, b) => a - b), med = (ends[4] + ends[5]) / 2;
  const now = Array.from({ length: L + 1 }, (_, k) => (Math.exp(C[n - L + k] - C[n]) - 1) * 100);
  TW.d = { an, now, med, up: ends.filter((v) => v > 0).length, lo: ends[0], hi: ends[9], days: Math.round(rows.length / 24) }; TW.at = Date.now();
  return TW.d;
}
async function twinCard() {
  const box = $("sig-twin"); if (!box) return;
  if (!TW.d) $("td-twin").textContent = "👯 " + t("tw_load");
  let d = null; try { d = await twinData(); } catch (e) { d = null; }
  if (!d) { box.innerHTML = ""; $("td-twin").textContent = "👯 —"; return; }
  const sg = (v) => (v >= 0 ? "+" : "−") + Math.abs(v).toFixed(1) + "%";
  $("td-twin").innerHTML = `👯 ${esc(t("td_twin", { u: d.up, m: sg(d.med) }))}`;
  box.innerHTML = `<div class="twin ${d.med >= 0 ? "up" : "dn"}"><div class="dct">👯 ${esc(t("tw_title"))}</div>
    <canvas id="tw-cv"></canvas>
    <div class="dch">${esc(t("tw_res", { u: d.up, m: sg(d.med) }))}</div>
    <p class="dcs">${esc(t("tw_range", { lo: sg(d.lo), hi: sg(d.hi), days: d.days }))}</p>
    <p class="gmn">${esc(t("tw_note"))}</p></div>`;
  const cv = $("tw-cv"), w = cv.clientWidth || 320, h = 150, dpr = window.devicePixelRatio || 1;
  cv.width = w * dpr; cv.height = h * dpr; cv.style.height = h + "px";
  const g = cv.getContext("2d"); g.scale(dpr, dpr);
  const all = d.now.concat(...d.an.map((a) => a.fut)), mn = Math.min(...all), mx = Math.max(...all);
  const X = (k) => 8 + (k / 72) * (w - 16), Y = (v) => 10 + (1 - (v - mn) / (mx - mn || 1)) * (h - 20);
  g.strokeStyle = "rgba(255,255,255,.15)"; g.setLineDash([3, 4]); g.beginPath(); g.moveTo(X(48), 4); g.lineTo(X(48), h - 4); g.moveTo(8, Y(0)); g.lineTo(w - 8, Y(0)); g.stroke(); g.setLineDash([]);
  for (const a of d.an) {
    const up = a.fut[24] >= 0; g.strokeStyle = up ? "rgba(61,255,160,.55)" : "rgba(255,77,125,.55)"; g.lineWidth = 1.3;
    g.beginPath(); a.fut.forEach((v, k) => (k ? g.lineTo(X(48 + k), Y(v)) : g.moveTo(X(48), Y(v)))); g.stroke();
  }
  g.shadowColor = "#22e3ff"; g.shadowBlur = 10; g.strokeStyle = "#22e3ff"; g.lineWidth = 2.6;
  g.beginPath(); d.now.forEach((v, k) => (k ? g.lineTo(X(k), Y(v)) : g.moveTo(X(k), Y(v)))); g.stroke(); g.shadowBlur = 0;
  g.fillStyle = "rgba(220,225,255,.6)"; g.font = "10px system-ui"; g.fillText(t("tw_now"), 10, h - 6); g.fillText(t("tw_next"), X(49), h - 6);
}

/* ---------- Card of the day: one 1080x1350 picture for X (risk, call of the day, twin, game score) ---------- */
async function dayCard() {
  const W = 1080, Hh = 1350, cv = document.createElement("canvas"); cv.width = W; cv.height = Hh;
  const g = cv.getContext("2d");
  const bg = g.createLinearGradient(0, 0, W, Hh); bg.addColorStop(0, "#0a0520"); bg.addColorStop(.55, "#120a3a"); bg.addColorStop(1, "#04131f");
  g.fillStyle = bg; g.fillRect(0, 0, W, Hh);
  for (let i = 0; i < 70; i++) { g.fillStyle = `rgba(${i % 2 ? "255,63,180" : "34,227,255"},${Math.random() * .25})`; g.beginPath(); g.arc(Math.random() * W, Math.random() * Hh, Math.random() * 3 + 1, 0, 7); g.fill(); }
  g.strokeStyle = "rgba(139,92,255,.18)"; g.lineWidth = 1;
  for (let x = 0; x <= W; x += 60) { g.beginPath(); g.moveTo(x, 900); g.lineTo(W / 2 + (x - W / 2) * 2.2, Hh); g.stroke(); }
  for (let y = 900; y <= Hh; y += 45) { g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); }
  const txt = (s, x, y, sz, col = "#fff", wt = 800, al = "left") => { g.font = `${wt} ${sz}px system-ui, -apple-system, sans-serif`; g.fillStyle = col; g.textAlign = al; g.fillText(s, x, y); };
  const glow = (c, b) => { g.shadowColor = c; g.shadowBlur = b; };
  const day = new Date().toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" });
  glow("#ff2fa0", 30); txt("MELLER BOT", 70, 120, 64, "#fff", 900); g.shadowBlur = 0;
  txt("Daily card · " + day, 70, 170, 32, "rgba(220,225,255,.75)", 600);
  const price = await gmPrice();
  if (price) { const gr = g.createLinearGradient(70, 0, 800, 0); gr.addColorStop(0, "#ff8a3d"); gr.addColorStop(.5, "#ff2fa0"); gr.addColorStop(1, "#22e3ff");
    glow("#ff2fa0", 25); txt("BTC $" + Math.round(price).toLocaleString("en-US"), 70, 290, 96, gr, 900); g.shadowBlur = 0; }
  const box = (y, h, col) => { g.fillStyle = "rgba(10,12,35,.75)"; g.strokeStyle = col; g.lineWidth = 3; glow(col, 18); g.beginPath(); g.roundRect(60, y, W - 120, h, 28); g.fill(); g.stroke(); g.shadowBlur = 0; };
  const rk = await riskData();
  box(340, 250, rk ? { calm: "#3dffa0", warm: "#ffd23d", hot: "#ff3d6e" }[riskZone(rk.score)] : "#8b5cff");
  txt("RISK METER", 100, 395, 30, "rgba(220,225,255,.7)", 800);
  if (rk) {
    const img = new Image(); img.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(gaugeSvg(rk.score, 360).replace("<svg ", '<svg xmlns="http://www.w3.org/2000/svg" '));
    await new Promise((r) => { img.onload = r; img.onerror = r; }); try { g.drawImage(img, 620, 400, 330, 180); } catch (e) { /* skip */ }
    txt(rk.score + "/100", 100, 490, 90, "#fff", 900);
    txt({ calm: "Calm", warm: "Heating up", hot: "Overheated" }[riskZone(rk.score)] + (rk.side !== "none" ? ` · ${rk.side}s at risk` : ""), 100, 550, 34, "rgba(220,225,255,.9)", 700);
  }
  const dc = LQ.acc && LQ.acc.d && LQ.acc.d.daily && LQ.acc.d.daily[0];
  box(620, 170, dc && dc.dir === "up" ? "#3dffa0" : dc && dc.dir === "dn" ? "#ff4d7d" : "#8b5cff");
  txt("BOT CALL OF THE DAY", 100, 675, 30, "rgba(220,225,255,.7)", 800);
  txt(!dc ? "No call yet" : dc.dir === "eq" ? "Balanced: no call today" : `${dc.dir === "up" ? "Up" : "Down"} to $${Math.round(dc.target).toLocaleString("en-US")}` + (dc.status === "hit" ? "  ✓ hit" : dc.status === "miss" ? "  ✗ miss" : ""), 100, 750, 52, "#fff", 900);
  const tw = TW.d;
  box(820, 170, tw && tw.med >= 0 ? "#3dffa0" : "#ff4d7d");
  txt("MARKET TWIN · 10 closest past moments", 100, 875, 30, "rgba(220,225,255,.7)", 800);
  txt(tw ? `${tw.up}/10 went up next 24h · median ${tw.med >= 0 ? "+" : "−"}${Math.abs(tw.med).toFixed(1)}%` : "—", 100, 950, 46, "#fff", 900);
  const gm = gmLoad(), done = gm.hist.filter((h) => h.res != null);
  box(1020, 150, "#22e3ff");
  txt("YOU VS THE BOT", 100, 1075, 30, "rgba(220,225,255,.7)", 800);
  txt(done.length ? `You ${done.filter((h) => h.res).length}/${done.length}` : "Play today: higher or lower by 20:00?", 100, 1135, 46, "#fff", 900);
  txt("paper data · not financial advice · alex198514.github.io/meller-bot", W / 2, 1290, 26, "rgba(220,225,255,.55)", 600, "center");
  return new Promise((r) => cv.toBlob(r, "image/png"));
}
document.addEventListener("click", async (e) => {
  const b = e.target.closest("#day-card"); if (!b) return;
  b.disabled = true; b.textContent = t("cd_wait");
  try {
    const blob = await dayCard(), name = "meller-bot-" + gmToday() + ".png", file = new File([blob], name, { type: "image/png" });
    if (navigator.canShare && navigator.canShare({ files: [file] })) await navigator.share({ files: [file] }).catch(() => {});
    else { const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); }
    track("daycard");
  } catch (err) { /* nothing */ }
  b.disabled = false; b.textContent = "📸 " + t("cd_btn");
});
function dayCardBtn() { $("td-title").textContent = t("td_title"); const b = $("day-card"); if (b && !b.disabled) b.textContent = "📸 " + t("cd_btn"); }
document.addEventListener("click", (e) => {
  const r = e.target.closest(".tdrow"); if (!r) return;
  const body = $("sig-" + r.dataset.td), open = body.hidden;
  document.querySelectorAll(".tdrow").forEach((x) => { x.setAttribute("aria-expanded", "false"); $("sig-" + x.dataset.td).hidden = true; });
  if (open) { body.hidden = false; r.setAttribute("aria-expanded", "true"); if (r.dataset.td === "twin") twinCard(); }
});

const hexRgb = (h) => [1, 3, 5].map((k) => parseInt(h.slice(k, k + 2), 16)).join(",");

function destroyCharts() {
  if (S.wChart) { S.wChart.remove(); S.wChart = null; }
  S.wKey = null;
  if (S.chart) { S.chart.remove(); S.chart = null; S.series = null; S.lv = null; }
  if (S.curveChart) { S.curveChart.remove(); S.curveChart = null; }
}

function show(tab) {
  if (tab !== S.tab) destroyCharts();
  if (tab !== "signal") {
    S.prevTab = tab;
    S.coinPushed = false;
    try { history.replaceState(null, "", "#" + tab + (tab === "waves" && S.wCoin ? "/" + S.wCoin : "")); } catch (e) { /* file:// */ }
  }
  document.body.classList.toggle("coin-open", tab === "signal");
  if (tab !== "signal") wsKline(null);
  if (tab !== "overview") closeBubbles();
  if (tab === "waves" && S.tab !== "waves") track("waves");
  if (tab === "liq" && S.tab !== "liq") { track("liq"); S.lqKey = null; }
  if (tab !== "liq") liveClose(); else LW.retry = 0;
  S.tab = tab;
  document.querySelectorAll(".tab").forEach((el) => { el.hidden = el.id !== "tab-" + tab; });
  document.querySelectorAll(".tabbar button").forEach((b) => b.classList.toggle("active", b.dataset.tab === tab));
  render();
  window.scrollTo(0, 0);
}

function render() {
  if (!S.data) return;
  renderHeader();
  if (S.tab === "signals") renderSignals();
  if (S.tab === "market") renderMarket();
  if (S.tab === "signal") renderSignal();
  if (S.tab === "positions") renderPositions();
  if (S.tab === "waves") renderWaves();
  if (S.tab === "liq") renderLiq();
  if (S.tab === "overview") renderOverview();
  fitAll();
}

/** The full-screen coin page (chart, plan, news) over the current tab; Back returns to that tab. */
function openCoin(sym, setup = null) {
  S.coin = sym;
  S.setupView = setup;
  if (setup) S.tf = hasSpot(sym) ? setup.tf : "1d";
  if (S.tab !== "signal") {
    try { history.pushState(null, "", "#signal/" + sym); S.coinPushed = true; } catch (e) { S.coinPushed = false; }
  }
  show("signal");
}

function closeCoin() {
  if (S.coinPushed) history.back();                   // the hashchange listener shows the previous tab
  else show(S.prevTab || "signals");
}

/** Deep links: #signal/BTCUSDT (coin page), #signals, #overview, ... Sets the coin; returns the tab named in the hash
 *  (or the current one). #signal without a coin opens the last viewed coin; the old #challenge opens the Overview. */
function hashTab() {
  let [tab, coin] = location.hash.slice(1).split("/");
  if (tab === "signal") {
    const last = storeGet("meller_last_coin");
    if (coin && S.bySym[coin]) S.coin = coin; else if (last && S.bySym[last]) S.coin = last;
  }
  if (tab === "challenge") tab = "overview";
  if (tab === "waves" && coin && S.bySym[coin]) S.wCoin = coin;
  return ["signals", "market", "signal", "positions", "waves", "liq", "overview"].includes(tab) ? tab : S.tab === "signal" ? S.prevTab : S.tab;
}
window.addEventListener("hashchange", () => { if (S.data) show(hashTab()); });

async function init() {
  $("status").textContent = t("loading");
  try {
    await loadData();
  } catch (e) {
    $("status").textContent = t("load_fail");
    return;
  }
  S.coin = (S.data.positions[0] || {}).symbol ||
    ovSyms().slice().sort((a, b) => a.dist_pct - b.dist_pct)[0].symbol;
  await Promise.all([loadNews(), loadFng()]);
  show(hashTab());
  await loadLive();
  render();
  wsConnect();
  setInterval(applyLive, 1000);
  setInterval(async () => {                                   // polling: only while the WebSocket is down
    if (WS.ok || document.hidden) return;
    await loadLive();
    if (S.tab !== "signal") render(); else renderHeader();
  }, 60 * 1000);
  document.addEventListener("visibilitychange", async () => {
    if (document.hidden) { wsClose(); stopBubbles(); return; }
    await loadLive();
    render();
    wsConnect();
  });
  setInterval(async () => { await loadNews(); if (S.tab === "signal") renderSigNews(S.coin); }, 10 * 60 * 1000);
  setInterval(async () => {                                   // Fear & Greed: every 10 minutes while the app is open
    if (document.hidden) return;
    await loadFng();
    if (S.tab === "overview") { renderFng(); fitAll(); }
  }, 10 * 60 * 1000);
}

$("tabbar").addEventListener("click", (e) => {
  const b = e.target.closest("button[data-tab]");
  if (b) { show(b.dataset.tab); track("tab-" + b.dataset.tab); }
});
// anonymous visit statistics (GoatCounter, no cookies): which tab was opened
function track(name) {
  try { if (window.goatcounter && window.goatcounter.count) window.goatcounter.count({ path: name, title: name, event: true }); } catch (e) {}
}
setInterval(() => {                                   // the "closes in N h" countdown
  if (!S.data) return;
  if (S.tab === "signals") { renderSignals(); fitAll(); }
  if (S.tab === "signal" && S.setupView) renderSetupBanner(S.coin);
}, 60000);
document.addEventListener("click", (e) => {               // liquidation map: window buttons
  const b = e.target.closest("button[data-lqw]");
  if (!b) return;
  S.lqWin = b.dataset.lqw;
  renderLiq();
});
document.addEventListener("change", (e) => {
  if (e.target.id !== "lq-coin") return;
  S.lqCoin = e.target.value;
  renderLiq();
});
document.addEventListener("click", (e) => {               // equity curve: switch all / breakout / wave
  const b = e.target.closest("button[data-cv]");
  if (!b) return;
  S.cvKey = b.dataset.cv;
  document.querySelectorAll("button[data-cv]").forEach((x) => x.classList.toggle("on", x === b));
  curve3D(SU().curve);
});
$("sg-filters").addEventListener("click", (e) => {
  const b = e.target.closest("button[data-f]");
  if (!b || b.dataset.f === S.sgFilter) return;
  S.sgFilter = b.dataset.f;
  S.sgShown = 20;
  renderSignals();
  fitAll();
});
$("sg-list").addEventListener("click", (e) => {
  if (e.target.closest("#sg-more")) { S.sgShown += 20; renderSignals(); fitAll(); return; }
  const card = e.target.closest(".sgc[data-sid]"), x = card && setupById(card.dataset.sid);
  if (x && S.bySym[x.symbol]) openCoin(x.symbol, x);
});
$("coin-back").addEventListener("click", closeCoin);
$("liq-side").addEventListener("click", (e) => { const b = e.target.closest("button[data-side]"); if (b) { S.liqSide = b.dataset.side; renderLiq(S.coin); } });
$("coin-waves").addEventListener("click", () => { S.wCoin = S.coin; S.coinPushed = false; show("waves"); });
$("w-search").addEventListener("input", wSuggest);
$("w-search").addEventListener("keydown", (e) => {
  if (e.key !== "Enter") return;
  const b = $("w-sugg").querySelector("button[data-wsym]");
  if (b) { e.preventDefault(); wPick(b.dataset.wsym); $("w-search").blur(); }
});
$("w-sugg").addEventListener("click", (e) => { const b = e.target.closest("button[data-wsym]"); if (b) wPick(b.dataset.wsym); });
document.addEventListener("click", (e) => { if (!e.target.closest(".wsearch")) $("w-sugg").hidden = true; });
$("w-tf").addEventListener("click", (e) => {
  const b = e.target.closest("button[data-tf]");
  if (b && b.dataset.tf !== S.wTf) { S.wTf = b.dataset.tf; renderWaves(); }
});
$("setups-info").addEventListener("click", () => {
  const ex = $("setups-explain"), on = ex.hidden;
  ex.hidden = !on;
  $("setups-info").setAttribute("aria-expanded", String(on));
});
$("setup-banner").addEventListener("click", (e) => {
  if (!e.target.closest("#setup-x")) return;
  S.setupView = null;
  renderSignal();
});
$("coins").addEventListener("click", (e) => {
  const row = e.target.closest(".row");
  if (row) openCoin(row.dataset.sym);
});
$("positions").addEventListener("click", (e) => {
  const card = e.target.closest(".pcard[data-sym]");
  if (card) openCoin(card.dataset.sym);
});
$("entered-btn").addEventListener("click", openSheet);
$("tfs").addEventListener("click", (e) => {
  const b = e.target.closest("button[data-tf]");
  if (b && b.dataset.tf !== S.tf) { S.tf = b.dataset.tf; renderSignal(); }
});
$("sheet-close").addEventListener("click", () => { $("sheet").hidden = true; });
$("sheet").addEventListener("click", (e) => { if (e.target.id === "sheet") $("sheet").hidden = true; });
$("entry-form").addEventListener("submit", saveSheet);
$("journal").addEventListener("click", jAction);
$("import-file").addEventListener("change", jImport);
$("search").addEventListener("input", (e) => { S.query = e.target.value; renderMarket(); fitAll(); });
$("theme").addEventListener("click", () => { setTheme(S.theme === "dark" ? "light" : "dark"); track("theme-" + S.theme); });
$("theme").setAttribute("aria-label", t(S.theme === "dark" ? "theme_light" : "theme_dark"));
$("lang").addEventListener("click", () => {
  S.lang = S.lang === "ru" ? "en" : "ru";
  storeSet("lang", S.lang);
  render();
});
$("bubbles-btn").addEventListener("click", () => openBubbles(true));
$("bubble-close").addEventListener("click", () => (B.full ? closeBubbles(false) : openBubbles(true)));
document.addEventListener("keydown", (e) => { if (e.key === "Escape" && B.full) closeBubbles(false); });
$("fng").addEventListener("click", () => { S.fngOpen = !S.fngOpen; renderFng(); fitAll(); });
$("fng").addEventListener("keydown", (e) => {
  if (e.key === "Enter" || e.key === " ") { e.preventDefault(); S.fngOpen = !S.fngOpen; renderFng(); }
});
document.querySelectorAll(".period-seg").forEach((seg) => seg.addEventListener("click", (e) => {   // shared: heatmap + bubbles
  const b = e.target.closest("button[data-p]");
  if (!b || b.dataset.p === B.period) return;
  B.period = b.dataset.p;
  storeSet("meller_bubble_period", B.period);
  document.querySelectorAll(".period-seg button").forEach((x) => x.classList.toggle("on", x.dataset.p === B.period));
  loadPeriod(B.period);
  if (B.open) syncView();
  renderHeat();
}));
$("heat").addEventListener("click", (e) => {
  const tile = e.target.closest(".ht[data-sym]");
  if (tile) openCoin(tile.dataset.sym);
});
(function () {                                               // tap a bubble: open that coin on the Signal tab
  const cv = $("bubbles");
  let down = null;
  cv.addEventListener("pointerdown", (e) => { down = { x: e.clientX, y: e.clientY }; });
  cv.addEventListener("pointerup", (e) => {
    if (!down || Math.hypot(e.clientX - down.x, e.clientY - down.y) > 12) { down = null; return; }
    down = null;
    const r = cv.getBoundingClientRect();
    const x = (e.clientX - r.left) * (B.w / r.width), y = (e.clientY - r.top) * (B.h / r.height);
    let hit = null, best = Infinity;
    for (const n of B.nodes) {
      const d = Math.hypot(x - n.x, y - n.y) / Math.max(n.r, 18);   // small bubbles get a finger-sized target
      if (d <= 1 && d < best) { best = d; hit = n; }
    }
    if (hit) { closeBubbles(); openCoin(hit.sym); }
  });
})();
$("more").addEventListener("click", () => { S.showAll = !S.showAll; renderMarket(); fitAll(); });
$("near-info").addEventListener("click", (e) => {
  const open = $("near-explain").hidden;
  $("near-explain").hidden = !open;
  e.currentTarget.setAttribute("aria-expanded", String(open));
});

/* ?debug=1: what iOS really gives the page (viewport size, zoom, standalone mode) */
function debugOverlay() {
  if (!new URLSearchParams(location.search).has("debug")) return;
  const box = document.createElement("div");
  box.className = "debug";
  document.body.appendChild(box);
  const meta = document.querySelector('meta[name="viewport"]');
  const update = () => {
    const vv = window.visualViewport;
    box.textContent = [
      `innerWidth × innerHeight: ${window.innerWidth} × ${window.innerHeight}`,
      `screen.width × height: ${screen.width} × ${screen.height}`,
      `devicePixelRatio: ${window.devicePixelRatio}`,
      `zoom (desktop-mode fix): ${window.__mb ? window.__mb.zoom.toFixed(3) : "n/a"}  effective width: ${window.__mb ? Math.round(window.__mb.width) : "n/a"}`,
      `visualViewport.scale: ${vv ? vv.scale : "n/a"}  (width ${vv ? Math.round(vv.width) : "n/a"})`,
      `display-mode standalone: ${matchMedia("(display-mode: standalone)").matches}`,
      `navigator.standalone: ${navigator.standalone}`,
      `documentElement.clientWidth: ${document.documentElement.clientWidth}  scrollWidth: ${document.documentElement.scrollWidth}`,
      `viewport meta: ${meta ? meta.content : "MISSING"}`,
      `url: ${location.pathname}${location.search}`,
    ].join("\n");
  };
  update();
  window.addEventListener("resize", update);
  if (window.visualViewport) window.visualViewport.addEventListener("resize", update);
  setInterval(update, 1000);
}

debugOverlay();
init();
