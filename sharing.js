// Shared by welcome and popup. No pre-selected option. Changing language never changes consent.
(function (root) {
    const fields = ["title","details","allow","decline","stop","active","failed","review","invite","clearStats","deleteKeys","reset","confirm","done","current"];
    const copy = {
        en:["Help improve translation","Reports exclude titles, translations, URLs, searches, API keys and user IDs. Help us diagnose translation issues. If enabled, the developer receives the extension version and counts of translation results, language pack downloads, configuration checks and errors via Cloudflare at most weekly. Reports are kept for up to 90 days. Turn off anytime in More settings. Translation works either way.","Allow sharing","Not now","Stop sharing","Sharing enabled","Could not save","Rate","How are bilingual titles working for you? Share an honest review or send feedback.","Clear local stats","Remove all API keys","Reset settings and keys","This cannot be undone. Continue?","Done","In use"],
        "zh-Hans":["帮助改进翻译","统计不会发送视频标题、译文、网址、搜索记录、API Key 或用户标识。愿意帮助我们排查翻译问题吗？开启后，每周最多通过 Cloudflare 向开发者发送一次扩展版本和汇总次数，涵盖翻译成败、语言包下载、配置验证和常见错误。数据最多保留 90 天，可随时在「更多设置」关闭。不分享也能正常翻译。","允许分享","暂不开启","关闭分享","已开启分享","保存失败","评价","双语标题用起来怎么样？欢迎分享真实体验。","清除本机统计","删除全部 API 密钥","重置设置并删除密钥","此操作无法撤销，确定继续吗？","操作完成","正在使用"],
        ja:["翻訳の改善に協力","統計には動画タイトル、訳文、URL、検索履歴、API キー、ユーザー ID は含まれません。同意すると、拡張機能のバージョンと翻訳結果、言語パックのダウンロード、設定の確認、エラーの件数を、最大で週に1回 Cloudflare 経由で開発者に送信します。データは最長90日間保存されます。「その他の設定」でいつでも停止できます。共有しなくても翻訳は使えます。","共有を許可","今はしない","共有を停止","共有中","保存できませんでした","評価","二言語タイトルの使い心地はいかがですか？率直な評価やご意見をお聞かせください。","端末の統計を消去","全 API キーを削除","設定をリセットしキーを削除","元に戻せません。続けますか？","完了","使用中"],
        ko:["번역 개선에 참여","통계에는 동영상 제목, 번역문, URL, 검색 기록, API 키 또는 사용자 ID가 포함되지 않습니다. 동의하면 확장 프로그램 버전과 번역 결과, 언어 팩 다운로드, 설정 확인, 오류의 집계 횟수가 일주일에 최대 한 번 Cloudflare를 통해 개발자에게 전송됩니다. 데이터는 최대 90일간 보관됩니다. 추가 설정에서 언제든 중지할 수 있고, 공유하지 않아도 번역을 사용할 수 있습니다.","공유 허용","나중에","공유 중지","공유 중","저장 실패","평가","이중 언어 제목을 사용해 보니 어떠셨나요? 솔직한 평가나 의견을 남겨 주세요.","로컬 통계 삭제","모든 API 키 삭제","설정 초기화 및 키 삭제","되돌릴 수 없습니다. 계속할까요?","완료","사용 중"],
        th:["ช่วยปรับปรุงการแปล","สถิติไม่รวมชื่อวิดีโอ คำแปล URL ประวัติการค้นหา คีย์ API หรือรหัสผู้ใช้ หากยินยอม ระบบจะส่งเวอร์ชันส่วนขยายและยอดรวมผลการแปล การดาวน์โหลดชุดภาษา การตรวจสอบการตั้งค่า และข้อผิดพลาดให้ผู้พัฒนาผ่าน Cloudflare ไม่เกินสัปดาห์ละครั้ง เก็บข้อมูลไม่เกิน 90 วัน หยุดแชร์ได้ทุกเมื่อในการตั้งค่าเพิ่มเติม และใช้งานการแปลได้แม้ไม่แชร์","อนุญาตให้แชร์","ไว้ก่อน","หยุดแชร์","เปิดแชร์แล้ว","บันทึกไม่ได้","ให้คะแนน","ชื่อสองภาษาเป็นอย่างไรบ้าง เขียนรีวิวตามจริงหรือแจ้งปัญหาได้เลย","ล้างสถิติในเครื่อง","ลบคีย์ API ทั้งหมด","รีเซ็ตการตั้งค่าและลบคีย์","ยกเลิกภายหลังไม่ได้ ทำต่อไหม","เสร็จแล้ว","กำลังใช้งาน"],
        es:["Ayuda a mejorar la traducción","Las estadísticas no incluyen títulos de vídeos, traducciones, URL, búsquedas, claves de API ni identificadores de usuario. Si aceptas, el desarrollador recibirá por Cloudflare, como máximo una vez a la semana, la versión de la extensión y los recuentos de resultados de traducción, descargas de paquetes de idiomas, verificaciones de configuración y errores. Los datos se conservan hasta 90 días. Puedes dejar de compartir en Más ajustes. La traducción funciona aunque no compartas.","Permitir","Ahora no","Dejar de compartir","Compartiendo","Error al guardar","Valorar","¿Qué te parecen los títulos bilingües? Comparte una reseña sincera o envía comentarios.","Borrar estadísticas locales","Eliminar todas las claves API","Restablecer ajustes y borrar claves","No se puede deshacer. ¿Continuar?","Listo","En uso"],
        fr:["Améliorer la traduction","Les statistiques n’incluent ni titres vidéo, ni traductions, ni URL, ni recherches, ni clés API, ni identifiants utilisateur. Avec votre accord, le développeur reçoit via Cloudflare, au plus une fois par semaine, la version de l’extension et les nombres de résultats de traduction, de téléchargements de packs linguistiques, de vérifications de configuration et d’erreurs. Les données sont conservées au maximum 90 jours. Vous pouvez arrêter le partage dans Plus de paramètres. La traduction fonctionne aussi sans partage.","Autoriser","Pas maintenant","Arrêter le partage","Partage activé","Échec de l’enregistrement","Noter","Que pensez-vous des titres bilingues ? Laissez un avis sincère ou envoyez vos remarques.","Effacer les statistiques locales","Supprimer toutes les clés API","Réinitialiser et supprimer les clés","Action irréversible. Continuer ?","Terminé","Actif"],
        de:["Übersetzung verbessern","Die Statistik enthält keine Videotitel, Übersetzungen, URLs, Suchanfragen, API-Schlüssel oder Nutzer-IDs. Mit deiner Zustimmung erhält der Entwickler über Cloudflare höchstens einmal pro Woche die Erweiterungsversion und die Anzahl der Übersetzungsergebnisse, Sprachpaket-Downloads, Konfigurationsprüfungen und Fehler. Die Daten werden bis zu 90 Tage gespeichert. Du kannst die Freigabe jederzeit in den weiteren Einstellungen beenden. Die Übersetzung funktioniert auch ohne Freigabe.","Freigeben","Jetzt nicht","Freigabe beenden","Freigabe aktiv","Speichern fehlgeschlagen","Bewerten","Wie gefallen dir zweisprachige Titel? Hinterlasse eine ehrliche Bewertung oder sende Feedback.","Lokale Statistik löschen","Alle API-Schlüssel löschen","Einstellungen und Schlüssel löschen","Nicht rückgängig zu machen. Fortfahren?","Fertig","Aktiv"],
        pt:["Ajude a melhorar a tradução","As estatísticas não incluem títulos de vídeos, traduções, URLs, pesquisas, chaves de API nem IDs de usuário. Com sua permissão, o desenvolvedor recebe via Cloudflare, no máximo uma vez por semana, a versão da extensão e as contagens de resultados de tradução, downloads de pacotes de idiomas, verificações de configuração e erros. Os dados são armazenados por até 90 dias. Você pode desativar o compartilhamento em Mais configurações. A tradução funciona mesmo sem compartilhar.","Permitir","Agora não","Parar de compartilhar","Compartilhamento ativo","Erro ao salvar","Avaliar","O que achou dos títulos bilíngues? Deixe uma avaliação sincera ou envie sua opinião.","Limpar estatísticas locais","Excluir todas as chaves de API","Redefinir ajustes e excluir chaves","Esta ação é irreversível. Continuar?","Concluído","Em uso"],
        id:["Bantu tingkatkan terjemahan","Statistik tidak mencakup judul video, terjemahan, URL, pencarian, kunci API, atau ID pengguna. Jika Anda setuju, versi ekstensi dan jumlah hasil terjemahan, unduhan paket bahasa, pemeriksaan konfigurasi, serta kesalahan dikirim ke pengembang melalui Cloudflare paling sering sekali seminggu. Data disimpan hingga 90 hari. Hentikan berbagi kapan saja di Setelan lainnya. Terjemahan tetap berfungsi tanpa berbagi.","Izinkan","Nanti saja","Berhenti berbagi","Berbagi aktif","Gagal menyimpan","Beri nilai","Bagaimana pengalaman Anda dengan judul dwibahasa? Berikan ulasan jujur atau kirim masukan.","Hapus statistik lokal","Hapus semua kunci API","Atur ulang setelan dan hapus kunci","Tidak dapat dibatalkan. Lanjutkan?","Selesai","Digunakan"],
        vi:["Giúp cải thiện bản dịch","Thống kê không bao gồm tiêu đề video, bản dịch, URL, lịch sử tìm kiếm, khóa API hay mã người dùng. Nếu bạn đồng ý, phiên bản tiện ích và số lượt kết quả dịch, tải gói ngôn ngữ, kiểm tra cấu hình và lỗi được gửi đến nhà phát triển qua Cloudflare tối đa một lần mỗi tuần. Dữ liệu được lưu tối đa 90 ngày. Bạn có thể tắt chia sẻ bất cứ lúc nào trong Cài đặt khác. Tính năng dịch vẫn hoạt động khi không chia sẻ.","Cho phép","Để sau","Dừng chia sẻ","Đã bật chia sẻ","Không lưu được","Đánh giá","Bạn thấy tiêu đề song ngữ thế nào? Hãy đánh giá chân thực hoặc gửi góp ý.","Xóa thống kê cục bộ","Xóa tất cả khóa API","Đặt lại cài đặt và xóa khóa","Không thể hoàn tác. Tiếp tục?","Đã xong","Đang dùng"],
        ru:["Помогите улучшить перевод","Статистика не содержит названий видео, переводов, URL, поисковых запросов, ключей API или идентификаторов пользователей. С вашего согласия разработчик получает через Cloudflare не чаще раза в неделю версию расширения и сводные данные о результатах перевода, загрузках языковых пакетов, проверках настроек и ошибках. Данные хранятся до 90 дней. Отключить отправку можно в дополнительных настройках. Перевод работает и без отправки статистики.","Разрешить","Не сейчас","Отключить","Отправка включена","Не удалось сохранить","Оценить","Как вам двуязычные заголовки? Оставьте честный отзыв или сообщите о проблеме.","Очистить статистику","Удалить все ключи API","Сбросить настройки и удалить ключи","Действие необратимо. Продолжить?","Готово","Используется"],
        ar:["ساعد في تحسين الترجمة","لا تتضمن الإحصاءات عناوين الفيديو أو الترجمات أو الروابط أو سجل البحث أو مفاتيح API أو معرّفات المستخدمين. بموافقتك، يتلقى المطوّر عبر Cloudflare مرة واحدة أسبوعيًا على الأكثر إصدار الإضافة وأعداد نتائج الترجمة وتنزيلات حزم اللغات وعمليات التحقق من الإعدادات والأخطاء. تُحفظ البيانات حتى 90 يومًا. يمكنك إيقاف المشاركة في أي وقت من الإعدادات الإضافية. تعمل الترجمة أيضًا دون مشاركة الإحصاءات.","السماح","ليس الآن","إيقاف المشاركة","المشاركة مفعّلة","تعذّر الحفظ","تقييم","ما رأيك في العناوين الثنائية؟ اكتب تقييمًا صادقًا أو أرسل ملاحظاتك.","مسح الإحصاءات المحلية","حذف جميع مفاتيح API","إعادة ضبط الإعدادات وحذف المفاتيح","لا يمكن التراجع. هل تريد المتابعة؟","تم","قيد الاستخدام"],
        hi:["अनुवाद बेहतर बनाने में मदद करें","आँकड़ों में वीडियो शीर्षक, अनुवाद, URL, खोज इतिहास, API कुंजियाँ या उपयोगकर्ता आईडी शामिल नहीं होतीं। आपकी सहमति से डेवलपर को Cloudflare के माध्यम से हफ़्ते में अधिकतम एक बार एक्सटेंशन का संस्करण और अनुवाद के नतीजों, भाषा पैक डाउनलोड, सेटिंग की जाँच और त्रुटियों की कुल गिनती मिलती है। डेटा अधिकतम 90 दिन तक रखा जाता है। आप अन्य सेटिंग में कभी भी साझाकरण बंद कर सकते हैं। साझा किए बिना भी अनुवाद काम करता है।","अनुमति दें","अभी नहीं","साझा करना रोकें","साझा करना चालू है","सहेजा नहीं गया","रेटिंग दें","दो भाषाओं वाले शीर्षक कैसे लगे? अपनी ईमानदार राय दें या समस्या बताएँ।","स्थानीय आँकड़े हटाएँ","सभी API कुंजियाँ हटाएँ","सेटिंग रीसेट कर कुंजियाँ हटाएँ","इसे वापस नहीं लिया जा सकता। जारी रखें?","हो गया","सक्रिय"]
    };
    const packs = Object.fromEntries(Object.entries(copy).map(([code,row])=>[code,Object.fromEntries(fields.map((f,i)=>[f,row[i]]))]));
    // The popup keeps its full privacy explanation. The welcome page uses a short invitation.
    const welcomePrompts = {
        "zh-Hans": ["愿意帮我们改进翻译吗？", "这项分享不包含视频标题、译文、网址、搜索记录、API Key 或用户标识。允许后，我们只会收到扩展版本和运行情况汇总，用来排查翻译、语言包下载和 AI 配置中遇到的问题，让双语标题更稳定地显示。", "允许"],
        en: ["Would you help us improve translation?", "This excludes video titles, translations, URLs, searches, API keys and user IDs. With your permission, we’ll receive only the extension version and a summary of results and errors. We use them to fix issues with translation, language packs and AI setup so bilingual titles appear more reliably.", "Allow"],
        ja: ["翻訳の改善にご協力いただけますか？", "動画タイトル、訳文、URL、検索履歴、API キー、ユーザー ID は共有されません。許可すると、拡張機能のバージョンと動作結果の集計のみが送信されます。翻訳、言語パックのダウンロード、AI 設定の問題を解決し、二言語タイトルを安定して表示するために使用します。", "許可"],
        ko: ["번역 개선에 참여해 주시겠어요?", "동영상 제목, 번역문, URL, 검색 기록, API 키 및 사용자 ID는 공유되지 않습니다. 허용하면 확장 프로그램 버전과 작동 결과 요약만 전송됩니다. 번역, 언어 팩 다운로드, AI 설정 문제를 해결해 두 언어로 제목이 안정적으로 표시되도록 하는 데만 사용합니다.", "허용"],
        th: ["ช่วยเราปรับปรุงการแปลได้ไหม", "ข้อมูลที่แชร์ไม่รวมชื่อวิดีโอ คำแปล URL ประวัติการค้นหา คีย์ API หรือรหัสผู้ใช้ หากอนุญาต เราจะได้รับเฉพาะเวอร์ชันส่วนขยายและสรุปผลการทำงาน เพื่อแก้ปัญหาการแปล การดาวน์โหลดชุดภาษา และการตั้งค่า AI ให้ชื่อสองภาษาแสดงได้อย่างเสถียร", "อนุญาต"],
        es: ["¿Nos ayudas a mejorar la traducción?", "No se comparten títulos, traducciones, URL, búsquedas, claves de API ni identificadores de usuario. Con tu permiso, recibiremos solo la versión de la extensión y un resumen de resultados y errores para resolver problemas de traducción, descarga de idiomas y configuración de IA.", "Permitir"],
        fr: ["Voulez-vous nous aider à améliorer la traduction ?", "Les titres, traductions, URL, recherches, clés API et identifiants restent exclus de ce partage. Avec votre accord, nous recevrons uniquement la version de l’extension et un bilan de fonctionnement pour résoudre les problèmes de traduction, de téléchargement des langues et de configuration de l’IA.", "Autoriser"],
        de: ["Möchtest du uns helfen, die Übersetzung zu verbessern?", "Videotitel, Übersetzungen, URLs, Suchanfragen, API-Schlüssel und Nutzer-IDs werden nicht geteilt. Mit deiner Erlaubnis erhalten wir nur die Erweiterungsversion und eine Zusammenfassung der Ergebnisse und Fehler, um Probleme bei Übersetzungen, Sprachpaketen und der KI-Einrichtung zu beheben.", "Erlauben"],
        pt: ["Quer nos ajudar a melhorar a tradução?", "O compartilhamento exclui títulos, traduções, URLs, pesquisas, chaves de API e IDs de usuário. Com sua permissão, recebemos apenas a versão da extensão e um resumo dos resultados e erros para corrigir falhas na tradução, no download de idiomas e na configuração da IA.", "Permitir"],
        id: ["Mau membantu kami meningkatkan penerjemahan?", "Judul video, terjemahan, URL, pencarian, kunci API, dan ID pengguna tidak dibagikan. Dengan izin Anda, kami hanya menerima versi ekstensi dan ringkasan hasil serta kesalahan untuk mengatasi masalah penerjemahan, unduhan paket bahasa, dan pengaturan AI.", "Izinkan"],
        vi: ["Bạn có muốn giúp chúng tôi cải thiện bản dịch không?", "Nội dung chia sẻ không bao gồm tiêu đề video, bản dịch, URL, lịch sử tìm kiếm, khóa API hay mã người dùng. Nếu bạn cho phép, chúng tôi chỉ nhận phiên bản tiện ích và bản tổng hợp kết quả hoạt động để khắc phục lỗi dịch, tải gói ngôn ngữ và thiết lập AI.", "Cho phép"],
        ru: ["Поможете нам улучшить перевод?", "Названия видео, переводы, ссылки, поисковые запросы, ключи API и идентификаторы пользователей не передаются. С вашего согласия мы получим только версию расширения и сводку результатов и ошибок для устранения проблем с переводом, загрузкой языковых пакетов и настройкой ИИ.", "Разрешить"],
        ar: ["هل تود مساعدتنا في تحسين الترجمة؟", "لا تشمل المشاركة عناوين الفيديو أو الترجمات أو الروابط أو سجل البحث أو مفاتيح API أو معرّفات المستخدمين. بموافقتك نتلقى فقط إصدار الإضافة وملخص نتائج التشغيل لمعالجة مشاكل الترجمة وتنزيل حزم اللغات وإعداد الذكاء الاصطناعي.", "سماح"],
        hi: ["क्या आप अनुवाद बेहतर बनाने में हमारी मदद करेंगे?", "वीडियो शीर्षक, अनुवाद, URL, खोज इतिहास, API कुंजियाँ या उपयोगकर्ता आईडी साझा नहीं किए जाते। आपकी अनुमति से हमें केवल एक्सटेंशन का संस्करण और कामकाज का सारांश मिलता है। इसका उपयोग अनुवाद, भाषा पैक डाउनलोड और AI सेटअप की समस्याएँ ठीक करने के लिए होता है।", "अनुमति दें"]
    };
    const confirmations = {
        "zh-Hans": ["已开启统计分享，感谢你的帮助！", "你可以随时在扩展的「更多设置」里关闭分享。"],
        en: ["Thanks for sharing usage statistics!", "Turn sharing off anytime in the extension’s More settings."],
        ja: ["統計情報の共有にご協力ありがとうございます。", "拡張機能の「その他の設定」でいつでも停止できます。"],
        ko: ["통계 공유에 참여해 주셔서 감사합니다!", "확장 프로그램의 추가 설정에서 언제든지 공유를 끌 수 있습니다."],
        th: ["ขอบคุณที่เปิดการแชร์สถิติ", "ปิดการแชร์ได้ทุกเมื่อในการตั้งค่าเพิ่มเติมของส่วนขยาย"],
        es: ["¡Gracias por compartir estadísticas!", "Puedes dejar de compartir en Más ajustes de la extensión."],
        fr: ["Merci de partager vos statistiques !", "Vous pouvez arrêter le partage dans les paramètres supplémentaires de l’extension."],
        de: ["Danke fürs Teilen der Statistik!", "Unter „Weitere Einstellungen“ kannst du das Teilen jederzeit beenden."],
        pt: ["Obrigado por compartilhar estatísticas!", "Desative o compartilhamento a qualquer momento em Mais configurações."],
        id: ["Terima kasih telah berbagi statistik!", "Nonaktifkan kapan saja di Setelan lainnya pada ekstensi."],
        vi: ["Cảm ơn bạn đã chia sẻ số liệu!", "Bạn có thể tắt chia sẻ trong phần Cài đặt khác của tiện ích."],
        ru: ["Спасибо, что делитесь статистикой!", "Отключить отправку можно в дополнительных настройках расширения."],
        ar: ["شكرًا لمشاركة الإحصاءات!", "يمكنك إيقاف المشاركة في أي وقت من الإعدادات الإضافية للإضافة."],
        hi: ["आँकड़े साझा करने के लिए धन्यवाद!", "एक्सटेंशन की अन्य सेटिंग में कभी भी साझा करना बंद कर सकते हैं।"]
    };
    for (const [code, [thanks, manage]] of Object.entries(confirmations)) Object.assign(packs[code], {thanks, manage});
    root.SharingText = packs;
    if (typeof module !== "undefined" && module.exports) module.exports = packs;
    if (typeof document === "undefined") return;
    document.addEventListener("DOMContentLoaded", async () => {
        const box = document.getElementById("sharingConsent");
        if (!box || !root.TRANSLATOR_SERVICE || !root.chrome?.storage?.local) return;
        const welcome = !!document.getElementById("openYouTube");
        const {sharingEnabled} = await chrome.storage.local.get("sharingEnabled");
        let enabled = sharingEnabled === true;
        let declined = false;
        let pending = false;
        const text = () => packs[document.documentElement.lang.replace("zh-CN","zh-Hans")] || packs.en;
        function draw() {
            const t = text();
            const prompt = welcome && !enabled ? welcomePrompts[document.documentElement.lang.replace("zh-CN","zh-Hans")] || welcomePrompts.en : null;
            box.replaceChildren();
            box.hidden = welcome && declined;
            box.toggleAttribute("data-confirmed", welcome && enabled);
            const title = document.createElement("strong");
            title.textContent = enabled ? t.active : t.title;
            const body = document.createElement("p");
            if (welcome && enabled) {
                title.textContent = "✓ " + t.thanks;
                body.textContent = t.manage;
                box.append(title, body);
                return;
            }
            if (prompt) {
                title.textContent = prompt[0];
                body.textContent = prompt[1];
            } else if (enabled && t === packs["zh-Hans"]) {
                title.textContent = "统计分享已开启";
                body.textContent = "每周最多分享一次翻译和配置的汇总次数及扩展版本。关闭后会清除待发送的统计，不影响翻译。";
            } else if (t === packs["zh-Hans"] || t === packs.en) {
                const split = t.details.search(/[。.]/) + 1;
                const privacy = document.createElement("strong");
                privacy.textContent = t.details.slice(0, split);
                body.append(privacy, document.createElement("br"), t.details.slice(split).trim());
            } else {
                body.textContent = t.details;
            }
            box.append(title,body);
            const status = document.createElement("span");
            status.setAttribute("role","status");
            for (const choice of (enabled ? [false] : welcome ? [false,true] : [true])) {
                const button = document.createElement("button");
                button.type = "button";
                button.textContent = choice ? (prompt?.[2] || t.allow) : enabled ? t.stop : t.decline;
                if (prompt && choice) button.className = "allow-sharing";
                button.disabled = pending;
                button.onclick = async () => {
                    if (pending) return;
                    pending = true;
                    try {
                        const result = await chrome.runtime.sendMessage({type:"setSharing",enabled:choice});
                        if (!result?.ok) throw new Error();
                        enabled = result.enabled;
                        declined = !choice;
                    } catch { status.textContent = text().failed; pending = false; return; }
                    pending = false;
                    draw();
                };
                box.append(button);
            }
            box.append(status);
        }
        chrome.storage.onChanged.addListener((changes,area) => {
            if (area === "local" && changes.sharingEnabled) {
                enabled = changes.sharingEnabled.newValue === true;
                declined = !enabled;
                draw();
            }
        });
        new MutationObserver(draw).observe(document.documentElement,{attributes:true,attributeFilter:["lang"]});
        draw();
    });
})(globalThis);
