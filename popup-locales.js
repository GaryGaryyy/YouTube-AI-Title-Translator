// Reviewed copy for the compact popup. Keep each locale explicit so new UI never falls back to English.
(function (root) {
    const text = {
        en: {
            providerRetired:"This provider preset has been retired and converted to a custom endpoint. Click Save to authorize access again.",
            appTitle:"YouTube Title Translator", brandSubtitle:"Bilingual titles · Explore more", masterLabel:"Translate", modeLocal:"On-device", modeAi:"AI translation",
            uiLanguageLabel:"Switch interface text", targetLanguageLabel:"Translate titles into", targetLanguageHint:"For YouTube video titles", feedback:"Feedback", supportDeveloper:"Support",
            testAndSave:"Verify & save", saveOnly:"Save without verification", saveOnlyHint:"Skips the test and applies this configuration.",
            privacyNote:"Key stored in browser", privacyLocalNote:"On-device translation", privacyTitle:"Privacy details",
            privacyDetailsAi:"Keys and settings are stored in this browser. AI translation and configuration tests send title text and the credentials needed for the API call directly to your chosen provider. That provider processes them under its own privacy policy. These requests may incur charges.",
            privacyDetailsLocal:"On-device translation runs on your device and does not send titles to an AI provider. Keys and settings remain in this browser. Chrome may download language packs on first use.",
            testFailExtension:"Could not contact the extension background. Reload the extension and try again.", testFailEmpty:"The provider returned no translation. Try again or choose another model.", testFailResponse:"The model returned an unexpected format. Try a recommended model.", testFailService:"The provider could not complete the request. Check its service status and try again.",
            changesNotSaved:"Changes were not saved. Your previous settings are still in use.", diagnosticLabel:"Diagnostic details", diagnosticTypeLabel:"Type", diagnosticHttpLabel:"HTTP status", verifiedSaved:"Verified and saved. Settings apply to open YouTube pages."
        },
        "zh-Hans": {
            providerRetired:"该服务商已下线预设，已转为自定义端点，请点击保存以重新授权。",
            appTitle:"YouTube 标题翻译", brandSubtitle:"双语标题 · 轻松看懂全球内容", masterLabel:"自动翻译", modeLocal:"本机翻译", modeAi:"AI 翻译",
            uiLanguageLabel:"切换界面文字", targetLanguageLabel:"标题翻译为", targetLanguageHint:"用于 YouTube 视频标题", feedback:"反馈", supportDeveloper:"支持",
            testAndSave:"验证并保存", saveOnly:"跳过验证保存", saveOnlyHint:"不验证可用性，直接保存并应用配置。",
            privacyNote:"Key 保存在本机", privacyLocalNote:"本机翻译", privacyTitle:"隐私说明",
            privacyDetailsAi:"Key 和设置保存在当前浏览器。使用 AI 翻译或主动验证配置时，标题及调用所需凭证会直接发送给你选择的服务商，由该服务商按其隐私政策处理。 这些请求可能产生费用。",
            privacyDetailsLocal:"本机翻译在设备上完成，标题不会发送给 AI 服务商。Key 和设置保存在当前浏览器，首次使用可能需要 Chrome 下载语言包。",
            testFailExtension:"无法连接扩展后台，请重新加载扩展后重试。", testFailEmpty:"服务商返回了空内容，未收到译文。请重试或切换模型。", testFailResponse:"模型返回的格式不正确，请尝试推荐模型。", testFailService:"服务商未能完成请求，请检查其服务状态后重试。",
            changesNotSaved:"当前更改未保存；原设置仍在使用。", diagnosticLabel:"诊断详情", diagnosticTypeLabel:"错误类型", diagnosticHttpLabel:"HTTP 状态", verifiedSaved:"已验证并保存，设置会应用到已打开的 YouTube 页面。"
        },
        ja: {
            providerRetired:"このプロバイダーのプリセットは終了し、カスタムエンドポイントに移行しました。保存をクリックしてアクセスを再許可してください。",
            appTitle:"YouTube タイトル翻訳", brandSubtitle:"二言語のタイトル · 世界の動画を楽しむ", masterLabel:"自動翻訳", modeLocal:"端末内翻訳", modeAi:"AI 翻訳",
            uiLanguageLabel:"表示する言語を切り替え", targetLanguageLabel:"タイトルの翻訳先", targetLanguageHint:"YouTube 動画のタイトルに適用", feedback:"ご意見", supportDeveloper:"支援",
            testAndSave:"確認して保存", saveOnly:"確認せずに保存", saveOnlyHint:"動作確認を省略して設定を保存・適用します。",
            privacyNote:"キーは端末内に保存", privacyLocalNote:"端末内翻訳", privacyTitle:"プライバシーについて",
            privacyDetailsAi:"キーと設定はこのブラウザーに保存されます。AI 翻訳や設定の動作確認では、タイトルと API 呼び出しに必要な認証情報を選択したプロバイダーに直接送信します。プロバイダーは自身のプライバシーポリシーに従って処理します。 これらのリクエストには料金がかかる場合があります。",
            privacyDetailsLocal:"端末内翻訳はお使いの端末で実行され、タイトルを AI プロバイダーに送信しません。キーと設定はこのブラウザーに保存されます。初回は Chrome が言語パックをダウンロードする場合があります。",
            testFailExtension:"拡張機能のバックグラウンドに接続できません。拡張機能を再読み込みしてお試しください。", testFailEmpty:"プロバイダーから翻訳が返されませんでした。再試行するか、別のモデルを選んでください。", testFailResponse:"モデルの応答形式が正しくありません。推奨モデルをお試しください。", testFailService:"プロバイダーがリクエストを処理できませんでした。サービスの状態を確認して再試行してください。",
            changesNotSaved:"変更は保存されていません。これまでの設定が引き続き使われます。", diagnosticLabel:"診断の詳細", diagnosticTypeLabel:"種類", diagnosticHttpLabel:"HTTP ステータス", verifiedSaved:"動作を確認して保存しました。開いている YouTube ページに適用されます。"
        },
        ko: {
            providerRetired:"이 제공업체의 프리셋이 종료되어 사용자 지정 엔드포인트로 전환되었습니다. 저장을 눌러 접근 권한을 다시 허용하세요.",
            appTitle:"YouTube 제목 번역", brandSubtitle:"두 언어로 제목 보기 · 세계의 영상 즐기기", masterLabel:"자동 번역", modeLocal:"기기 내 번역", modeAi:"AI 번역",
            uiLanguageLabel:"화면 표시 언어 변경", targetLanguageLabel:"제목을 번역할 언어", targetLanguageHint:"YouTube 동영상 제목에 적용", feedback:"의견", supportDeveloper:"후원",
            testAndSave:"확인 후 저장", saveOnly:"확인 없이 저장", saveOnlyHint:"작동 확인을 건너뛰고 설정을 저장하여 적용합니다.",
            privacyNote:"키는 기기에 저장", privacyLocalNote:"기기 내 번역", privacyTitle:"개인정보 처리 안내",
            privacyDetailsAi:"키와 설정은 이 브라우저에 저장됩니다. AI 번역이나 설정 확인 시 제목과 API 호출에 필요한 인증 정보가 선택한 제공업체로 직접 전송됩니다. 제공업체는 자체 개인정보 처리방침에 따라 이를 처리합니다. 이 요청에는 요금이 발생할 수 있습니다.",
            privacyDetailsLocal:"기기 내 번역은 사용자의 기기에서 실행되며 제목을 AI 제공업체로 전송하지 않습니다. 키와 설정은 이 브라우저에 저장됩니다.  처음 사용하면 Chrome이 언어 팩을 다운로드할 수 있습니다.",
            testFailExtension:"확장 프로그램의 백그라운드에 연결할 수 없습니다. 확장 프로그램을 새로고침한 후 다시 시도하세요.", testFailEmpty:"제공업체에서 번역을 반환하지 않았습니다. 다시 시도하거나 다른 모델을 선택하세요.", testFailResponse:"모델의 응답 형식이 올바르지 않습니다. 권장 모델을 사용해 보세요.", testFailService:"제공업체가 요청을 처리하지 못했습니다. 서비스 상태를 확인한 후 다시 시도하세요.",
            changesNotSaved:"변경 사항이 저장되지 않았습니다. 이전 설정을 계속 사용합니다.", diagnosticLabel:"진단 정보", diagnosticTypeLabel:"유형", diagnosticHttpLabel:"HTTP 상태", verifiedSaved:"작동을 확인하고 저장했습니다. 열려 있는 YouTube 페이지에 적용됩니다."
        },
        th: {
            providerRetired:"ค่าที่ตั้งไว้ของผู้ให้บริการนี้ถูกยกเลิกและเปลี่ยนเป็นปลายทางกำหนดเองแล้ว คลิกบันทึกเพื่ออนุญาตการเข้าถึงอีกครั้ง",
            appTitle:"แปลชื่อวิดีโอ YouTube", brandSubtitle:"ชื่อวิดีโอสองภาษา · รับชมได้ทั่วโลก", masterLabel:"แปลอัตโนมัติ", modeLocal:"บนอุปกรณ์", modeAi:"แปลด้วย AI",
            uiLanguageLabel:"เปลี่ยนภาษาที่แสดง", targetLanguageLabel:"แปลชื่อวิดีโอเป็น", targetLanguageHint:"ใช้กับชื่อวิดีโอ YouTube", feedback:"ข้อเสนอแนะ", supportDeveloper:"สนับสนุน",
            testAndSave:"ตรวจสอบและบันทึก", saveOnly:"บันทึกโดยไม่ตรวจสอบ", saveOnlyHint:"ข้ามการทดสอบแล้วบันทึกและใช้การตั้งค่านี้",
            privacyNote:"เก็บคีย์ในเครื่อง", privacyLocalNote:"แปลบนอุปกรณ์", privacyTitle:"รายละเอียดความเป็นส่วนตัว",
            privacyDetailsAi:"คีย์และการตั้งค่าจะเก็บไว้ในเบราว์เซอร์นี้ การแปลด้วย AI และการตรวจสอบการตั้งค่าจะส่งชื่อวิดีโอและข้อมูลยืนยันตัวตนที่จำเป็นต่อการเรียก API ไปยังผู้ให้บริการที่คุณเลือกโดยตรง ผู้ให้บริการจะประมวลผลตามนโยบายความเป็นส่วนตัวของตน คำขอเหล่านี้อาจมีค่าใช้จ่าย",
            privacyDetailsLocal:"การแปลบนอุปกรณ์ทำงานในเครื่องของคุณและไม่ส่งชื่อวิดีโอให้ผู้ให้บริการ AI คีย์และการตั้งค่าจะเก็บไว้ในเบราว์เซอร์นี้  เมื่อใช้ครั้งแรก Chrome อาจดาวน์โหลดชุดภาษา",
            testFailExtension:"ติดต่อระบบเบื้องหลังของส่วนขยายไม่ได้ โปรดโหลดส่วนขยายใหม่แล้วลองอีกครั้ง", testFailEmpty:"ผู้ให้บริการไม่ได้ส่งคำแปลกลับมา โปรดลองอีกครั้งหรือเลือกโมเดลอื่น", testFailResponse:"รูปแบบคำตอบจากโมเดลไม่ถูกต้อง โปรดลองใช้โมเดลที่แนะนำ", testFailService:"ผู้ให้บริการประมวลผลคำขอไม่สำเร็จ โปรดตรวจสอบสถานะบริการแล้วลองอีกครั้ง",
            changesNotSaved:"ยังไม่ได้บันทึกการเปลี่ยนแปลง ระบบยังใช้การตั้งค่าเดิม", diagnosticLabel:"รายละเอียดการวินิจฉัย", diagnosticTypeLabel:"ประเภท", diagnosticHttpLabel:"สถานะ HTTP", verifiedSaved:"ตรวจสอบและบันทึกแล้ว การตั้งค่าจะใช้กับหน้า YouTube ที่เปิดอยู่"
        },
        es: {
            providerRetired:"Este proveedor ya no tiene un ajuste predefinido y se ha convertido en un punto de conexión personalizado. Pulsa Guardar para volver a autorizar el acceso.",
            appTitle:"Traductor de títulos", brandSubtitle:"Títulos bilingües · Descubre más", masterLabel:"Traducir", modeLocal:"En el dispositivo", modeAi:"Traducción IA",
            uiLanguageLabel:"Cambiar el idioma de la interfaz", targetLanguageLabel:"Traducir títulos a", targetLanguageHint:"Para títulos de vídeos de YouTube", feedback:"Comentarios", supportDeveloper:"Apoyar",
            testAndSave:"Verificar y guardar", saveOnly:"Guardar sin verificar", saveOnlyHint:"Omite la prueba y aplica esta configuración.",
            privacyNote:"Clave local", privacyLocalNote:"Traducción local", privacyTitle:"Detalles de privacidad",
            privacyDetailsAi:"Las claves y los ajustes se guardan en este navegador. La traducción con IA y las pruebas de configuración envían los títulos y las credenciales necesarias para llamar a la API directamente al proveedor elegido. Este los trata conforme a su política de privacidad. Estas solicitudes pueden generar cargos.",
            privacyDetailsLocal:"La traducción se ejecuta en tu dispositivo y no envía títulos a proveedores de IA. Las claves y los ajustes permanecen en este navegador. Chrome puede descargar paquetes de idiomas la primera vez.",
            testFailExtension:"No se pudo conectar con el proceso en segundo plano de la extensión. Vuelve a cargarla e inténtalo de nuevo.", testFailEmpty:"El proveedor no devolvió ninguna traducción. Inténtalo de nuevo o elige otro modelo.", testFailResponse:"El modelo devolvió un formato inesperado. Prueba un modelo recomendado.", testFailService:"El proveedor no pudo completar la solicitud. Comprueba el estado del servicio e inténtalo de nuevo.",
            changesNotSaved:"Los cambios no se han guardado. Se siguen usando los ajustes anteriores.", diagnosticLabel:"Detalles de diagnóstico", diagnosticTypeLabel:"Tipo", diagnosticHttpLabel:"Estado HTTP", verifiedSaved:"Verificado y guardado. Los ajustes se aplican a las páginas de YouTube abiertas."
        },
        fr: {
            providerRetired:"Ce préréglage de fournisseur a été retiré et converti en point de terminaison personnalisé. Cliquez sur Enregistrer pour autoriser à nouveau l’accès.",
            appTitle:"Traducteur de titres", brandSubtitle:"Titres bilingues · Découvrez plus", masterLabel:"Traduire", modeLocal:"Sur l’appareil", modeAi:"Traduction IA",
            uiLanguageLabel:"Changer la langue de l’interface", targetLanguageLabel:"Traduire les titres en", targetLanguageHint:"Pour les titres des vidéos YouTube", feedback:"Avis", supportDeveloper:"Soutenir",
            testAndSave:"Vérifier et enregistrer", saveOnly:"Enregistrer sans vérifier", saveOnlyHint:"Ignore le test et applique cette configuration.",
            privacyNote:"Clé stockée ici", privacyLocalNote:"Traduction locale", privacyTitle:"Détails de confidentialité",
            privacyDetailsAi:"Les clés et les paramètres sont stockés dans ce navigateur. La traduction IA et les tests de configuration envoient les titres et les identifiants nécessaires à l’appel API directement au fournisseur choisi. Celui-ci les traite selon sa propre politique de confidentialité. Ces requêtes peuvent entraîner des frais.",
            privacyDetailsLocal:"La traduction s’exécute sur votre appareil et n’envoie aucun titre à un fournisseur IA. Les clés et les paramètres restent dans ce navigateur. Chrome peut télécharger des packs linguistiques lors de la première utilisation.",
            testFailExtension:"Impossible de joindre le processus en arrière-plan de l’extension. Rechargez l’extension et réessayez.", testFailEmpty:"Le fournisseur n’a renvoyé aucune traduction. Réessayez ou choisissez un autre modèle.", testFailResponse:"Le modèle a renvoyé un format inattendu. Essayez un modèle recommandé.", testFailService:"Le fournisseur n’a pas pu traiter la demande. Vérifiez l’état du service et réessayez.",
            changesNotSaved:"Les modifications n’ont pas été enregistrées. Les paramètres précédents restent actifs.", diagnosticLabel:"Détails du diagnostic", diagnosticTypeLabel:"Type", diagnosticHttpLabel:"Statut HTTP", verifiedSaved:"Vérification réussie et paramètres enregistrés. Ils s’appliquent aux pages YouTube ouvertes."
        },
        de: {
            providerRetired:"Diese Anbietervoreinstellung wurde entfernt und in einen eigenen Endpunkt umgewandelt. Klicken Sie auf Speichern, um den Zugriff erneut zu erlauben.",
            appTitle:"YouTube-Titelübersetzer", brandSubtitle:"Zweisprachige Titel · Mehr entdecken", masterLabel:"Übersetzen", modeLocal:"Auf dem Gerät", modeAi:"KI-Übersetzung",
            uiLanguageLabel:"Sprache der Oberfläche wechseln", targetLanguageLabel:"Titel übersetzen in", targetLanguageHint:"Für YouTube-Videotitel", feedback:"Feedback", supportDeveloper:"Unterstützen",
            testAndSave:"Prüfen und speichern", saveOnly:"Ohne Prüfung speichern", saveOnlyHint:"Überspringt den Test und übernimmt diese Einstellungen.",
            privacyNote:"Schlüssel lokal", privacyLocalNote:"Lokale Übersetzung", privacyTitle:"Datenschutzhinweise",
            privacyDetailsAi:"Schlüssel und Einstellungen werden in diesem Browser gespeichert. KI-Übersetzungen und Konfigurationstests senden Titel und die für den API-Aufruf nötigen Zugangsdaten direkt an den gewählten Anbieter. Dieser verarbeitet sie gemäß seiner eigenen Datenschutzerklärung. Diese Anfragen können Kosten verursachen.",
            privacyDetailsLocal:"Die Übersetzung läuft auf Ihrem Gerät und sendet keine Titel an KI-Anbieter. Schlüssel und Einstellungen bleiben in diesem Browser.  Beim ersten Einsatz kann Chrome Sprachpakete herunterladen.",
            testFailExtension:"Der Hintergrundprozess der Erweiterung ist nicht erreichbar. Laden Sie die Erweiterung neu und versuchen Sie es erneut.", testFailEmpty:"Der Anbieter hat keine Übersetzung zurückgegeben. Versuchen Sie es erneut oder wählen Sie ein anderes Modell.", testFailResponse:"Das Modell hat ein unerwartetes Format zurückgegeben. Versuchen Sie ein empfohlenes Modell.", testFailService:"Der Anbieter konnte die Anfrage nicht verarbeiten. Prüfen Sie den Dienststatus und versuchen Sie es erneut.",
            changesNotSaved:"Die Änderungen wurden nicht gespeichert. Die bisherigen Einstellungen bleiben aktiv.", diagnosticLabel:"Diagnosedetails", diagnosticTypeLabel:"Typ", diagnosticHttpLabel:"HTTP-Status", verifiedSaved:"Geprüft und gespeichert. Die Einstellungen gelten für offene YouTube-Seiten."
        },
        pt: {
            providerRetired:"Esta predefinição foi removida e convertida em um endpoint personalizado. Clique em Salvar para autorizar o acesso novamente.",
            appTitle:"Tradutor de títulos", brandSubtitle:"Títulos bilíngues · Descubra mais", masterLabel:"Traduzir", modeLocal:"No dispositivo", modeAi:"Tradução IA",
            uiLanguageLabel:"Alterar o idioma da interface", targetLanguageLabel:"Traduzir títulos para", targetLanguageHint:"Para títulos de vídeos do YouTube", feedback:"Comentários", supportDeveloper:"Apoiar",
            testAndSave:"Verificar e salvar", saveOnly:"Salvar sem verificar", saveOnlyHint:"Pula o teste e aplica esta configuração.",
            privacyNote:"Chave local", privacyLocalNote:"Tradução local", privacyTitle:"Detalhes de privacidade",
            privacyDetailsAi:"As chaves e as configurações ficam neste navegador. A tradução com IA e os testes de configuração enviam os títulos e as credenciais necessárias para chamar a API diretamente ao provedor escolhido. Ele processa esses dados conforme sua própria política de privacidade. Essas solicitações podem gerar custos.",
            privacyDetailsLocal:"A tradução é executada no seu dispositivo e não envia títulos a provedores de IA. As chaves e as configurações ficam neste navegador.  O Chrome pode baixar pacotes de idiomas no primeiro uso.",
            testFailExtension:"Não foi possível acessar o processo em segundo plano da extensão. Recarregue a extensão e tente novamente.", testFailEmpty:"O provedor não retornou uma tradução. Tente novamente ou escolha outro modelo.", testFailResponse:"O modelo retornou um formato inesperado. Tente um modelo recomendado.", testFailService:"O provedor não conseguiu processar a solicitação. Verifique o status do serviço e tente novamente.",
            changesNotSaved:"As alterações não foram salvas. As configurações anteriores continuam em uso.", diagnosticLabel:"Detalhes do diagnóstico", diagnosticTypeLabel:"Tipo", diagnosticHttpLabel:"Status HTTP", verifiedSaved:"Verificado e salvo. As configurações se aplicam às páginas do YouTube abertas."
        },
        id: {
            providerRetired:"Prasetel penyedia ini telah dihentikan dan dialihkan ke endpoint kustom. Klik Simpan untuk mengizinkan akses kembali.",
            appTitle:"Penerjemah judul", brandSubtitle:"Judul dwibahasa · Jelajahi dunia", masterLabel:"Terjemahkan", modeLocal:"Di perangkat", modeAi:"Terjemahan AI",
            uiLanguageLabel:"Ubah bahasa tampilan", targetLanguageLabel:"Terjemahkan judul ke", targetLanguageHint:"Untuk judul video YouTube", feedback:"Masukan", supportDeveloper:"Dukung",
            testAndSave:"Verifikasi dan simpan", saveOnly:"Simpan tanpa verifikasi", saveOnlyHint:"Melewati pengujian dan menerapkan konfigurasi ini.",
            privacyNote:"Kunci lokal", privacyLocalNote:"Terjemahan lokal", privacyTitle:"Informasi privasi",
            privacyDetailsAi:"Kunci dan pengaturan disimpan di browser ini. Terjemahan AI dan pengujian konfigurasi mengirim judul serta kredensial yang diperlukan untuk memanggil API langsung ke penyedia pilihan Anda. Penyedia memprosesnya sesuai kebijakan privasinya. Permintaan ini mungkin dikenai biaya.",
            privacyDetailsLocal:"Terjemahan berjalan di perangkat Anda dan tidak mengirim judul ke penyedia AI. Kunci dan pengaturan tetap disimpan di browser ini. Chrome mungkin mengunduh paket bahasa saat pertama kali digunakan.",
            testFailExtension:"Tidak dapat terhubung ke proses latar belakang ekstensi. Muat ulang ekstensi dan coba lagi.", testFailEmpty:"Penyedia tidak mengembalikan terjemahan. Coba lagi atau pilih model lain.", testFailResponse:"Model mengembalikan format yang tidak sesuai. Coba model yang direkomendasikan.", testFailService:"Penyedia tidak dapat memproses permintaan. Periksa status layanan dan coba lagi.",
            changesNotSaved:"Perubahan belum disimpan. Pengaturan sebelumnya masih digunakan.", diagnosticLabel:"Detail diagnostik", diagnosticTypeLabel:"Jenis", diagnosticHttpLabel:"Status HTTP", verifiedSaved:"Berhasil diverifikasi dan disimpan. Pengaturan berlaku pada halaman YouTube yang terbuka."
        },
        vi: {
            providerRetired:"Cấu hình sẵn của nhà cung cấp này đã ngừng và được chuyển thành điểm cuối tùy chỉnh. Nhấp Lưu để cấp lại quyền truy cập.",
            appTitle:"Dịch tiêu đề YouTube", brandSubtitle:"Tiêu đề song ngữ · Khám phá thêm", masterLabel:"Tự động dịch", modeLocal:"Trên thiết bị", modeAi:"Dịch bằng AI",
            uiLanguageLabel:"Đổi ngôn ngữ giao diện", targetLanguageLabel:"Dịch tiêu đề sang", targetLanguageHint:"Áp dụng cho tiêu đề video YouTube", feedback:"Góp ý", supportDeveloper:"Ủng hộ",
            testAndSave:"Kiểm tra và lưu", saveOnly:"Lưu không qua kiểm tra", saveOnlyHint:"Bỏ qua bước kiểm tra và áp dụng cấu hình này.",
            privacyNote:"Khóa lưu trên thiết bị", privacyLocalNote:"Dịch trên thiết bị", privacyTitle:"Thông tin quyền riêng tư",
            privacyDetailsAi:"Khóa và cài đặt được lưu trong trình duyệt này. Khi dịch bằng AI hoặc kiểm tra cấu hình, tiêu đề và thông tin xác thực cần cho lệnh gọi API được gửi trực tiếp đến nhà cung cấp bạn chọn. Nhà cung cấp xử lý theo chính sách quyền riêng tư của họ. Các yêu cầu này có thể phát sinh phí.",
            privacyDetailsLocal:"Bản dịch được xử lý trên thiết bị của bạn và không gửi tiêu đề đến nhà cung cấp AI. Khóa và cài đặt vẫn được lưu trong trình duyệt này. Chrome có thể tải gói ngôn ngữ khi dùng lần đầu.",
            testFailExtension:"Không thể kết nối với tiến trình nền của tiện ích. Hãy tải lại tiện ích rồi thử lại.", testFailEmpty:"Nhà cung cấp không trả về bản dịch. Hãy thử lại hoặc chọn mô hình khác.", testFailResponse:"Mô hình trả về định dạng không đúng. Hãy thử mô hình được đề xuất.", testFailService:"Nhà cung cấp không thể xử lý yêu cầu. Hãy kiểm tra trạng thái dịch vụ rồi thử lại.",
            changesNotSaved:"Các thay đổi chưa được lưu. Cài đặt trước đó vẫn được sử dụng.", diagnosticLabel:"Chi tiết chẩn đoán", diagnosticTypeLabel:"Loại", diagnosticHttpLabel:"Trạng thái HTTP", verifiedSaved:"Đã kiểm tra và lưu. Cài đặt áp dụng cho các trang YouTube đang mở."
        },
        ru: {
            providerRetired:"Предустановка этого провайдера удалена и преобразована в собственный адрес API. Нажмите «Сохранить», чтобы снова разрешить доступ.",
            appTitle:"Переводчик заголовков", brandSubtitle:"Два языка · Больше открытий", masterLabel:"Перевод", modeLocal:"На устройстве", modeAi:"ИИ-перевод",
            uiLanguageLabel:"Изменить язык интерфейса", targetLanguageLabel:"Переводить заголовки на", targetLanguageHint:"Для заголовков видео YouTube", feedback:"Отзыв", supportDeveloper:"Поддержка",
            testAndSave:"Проверить и сохранить", saveOnly:"Сохранить без проверки", saveOnlyHint:"Сохраняет и применяет настройки без теста.",
            privacyNote:"Ключ в браузере", privacyLocalNote:"Локальный перевод", privacyTitle:"О конфиденциальности",
            privacyDetailsAi:"Ключи и настройки хранятся в этом браузере. При ИИ-переводе и проверке настроек заголовки и данные авторизации, необходимые для вызова API, отправляются напрямую выбранному провайдеру. Он обрабатывает их по собственной политике конфиденциальности. За эти запросы может взиматься плата.",
            privacyDetailsLocal:"Перевод выполняется на вашем устройстве, а заголовки не отправляются ИИ-провайдеру. Ключи и настройки остаются в этом браузере.  При первом использовании Chrome может скачать языковые пакеты.",
            testFailExtension:"Не удалось связаться с фоновым процессом расширения. Перезагрузите расширение и попробуйте снова.", testFailEmpty:"Провайдер не вернул перевод. Повторите попытку или выберите другую модель.", testFailResponse:"Модель вернула ответ в неожиданном формате. Попробуйте рекомендованную модель.", testFailService:"Провайдер не смог обработать запрос. Проверьте состояние сервиса и повторите попытку.",
            changesNotSaved:"Изменения не сохранены. Прежние настройки остаются в силе.", diagnosticLabel:"Диагностика", diagnosticTypeLabel:"Тип", diagnosticHttpLabel:"Статус HTTP", verifiedSaved:"Проверено и сохранено. Настройки применяются к открытым страницам YouTube."
        },
        ar: {
            providerRetired:"تم إيقاف الإعداد المسبق لهذا المزوّد وتحويله إلى نقطة نهاية مخصصة. انقر على حفظ للسماح بالوصول مجددًا.",
            appTitle:"مترجم عناوين YouTube", brandSubtitle:"عناوين بلغتين · اكتشف المزيد", masterLabel:"ترجمة تلقائية", modeLocal:"على الجهاز", modeAi:"ترجمة بالذكاء الاصطناعي",
            uiLanguageLabel:"تغيير لغة الواجهة", targetLanguageLabel:"ترجمة العناوين إلى", targetLanguageHint:"لعناوين فيديوهات YouTube", feedback:"ملاحظات", supportDeveloper:"دعم",
            testAndSave:"التحقق والحفظ", saveOnly:"الحفظ دون تحقق", saveOnlyHint:"يتخطى الاختبار ويحفظ هذه الإعدادات ويطبقها.",
            privacyNote:"المفتاح محفوظ محليًا", privacyLocalNote:"ترجمة على الجهاز", privacyTitle:"تفاصيل الخصوصية",
            privacyDetailsAi:"تُحفظ المفاتيح والإعدادات في هذا المتصفح. ترسل الترجمة بالذكاء الاصطناعي واختبارات الإعدادات العناوين وبيانات الاعتماد اللازمة لاستدعاء API مباشرة إلى المزوّد الذي تختاره. يعالج المزوّد هذه البيانات وفق سياسة الخصوصية الخاصة به. قد تترتب رسوم على هذه الطلبات.",
            privacyDetailsLocal:"تعمل الترجمة على جهازك ولا ترسل العناوين إلى مزوّد للذكاء الاصطناعي. تبقى المفاتيح والإعدادات في هذا المتصفح.  قد ينزّل Chrome حزم اللغات عند الاستخدام لأول مرة.",
            testFailExtension:"تعذّر الاتصال بعملية الإضافة في الخلفية. أعد تحميل الإضافة وحاول مرة أخرى.", testFailEmpty:"لم يُرجع المزوّد أي ترجمة. حاول مرة أخرى أو اختر نموذجًا آخر.", testFailResponse:"أرجع النموذج تنسيقًا غير متوقع. جرّب نموذجًا موصى به.", testFailService:"لم يتمكن المزوّد من معالجة الطلب. تحقق من حالة الخدمة وحاول مرة أخرى.",
            changesNotSaved:"لم تُحفظ التغييرات. لا تزال الإعدادات السابقة قيد الاستخدام.", diagnosticLabel:"تفاصيل التشخيص", diagnosticTypeLabel:"النوع", diagnosticHttpLabel:"حالة HTTP", verifiedSaved:"تم التحقق والحفظ. تُطبّق الإعدادات على صفحات YouTube المفتوحة."
        },
        hi: {
            providerRetired:"इस प्रदाता की पूर्वनिर्धारित सेटिंग हटा दी गई है और इसे कस्टम API पते में बदल दिया गया है। पहुँच की अनुमति फिर देने के लिए सहेजें पर क्लिक करें।",
            appTitle:"YouTube शीर्षक अनुवादक", brandSubtitle:"दो भाषाओं में शीर्षक · और जानें", masterLabel:"अनुवाद", modeLocal:"डिवाइस पर", modeAi:"AI अनुवाद",
            uiLanguageLabel:"इंटरफ़ेस की भाषा बदलें", targetLanguageLabel:"शीर्षकों का अनुवाद करें", targetLanguageHint:"YouTube वीडियो के शीर्षकों के लिए", feedback:"सुझाव", supportDeveloper:"सहयोग",
            testAndSave:"जाँचें और सहेजें", saveOnly:"बिना जाँच के सहेजें", saveOnlyHint:"जाँच छोड़कर यह सेटिंग सहेजता और लागू करता है।",
            privacyNote:"कुंजी डिवाइस पर सहेजी जाती है", privacyLocalNote:"डिवाइस पर अनुवाद", privacyTitle:"गोपनीयता की जानकारी",
            privacyDetailsAi:"कुंजियाँ और सेटिंग इस ब्राउज़र में सहेजी जाती हैं। AI अनुवाद और सेटिंग की जाँच के दौरान शीर्षक तथा API कॉल के लिए ज़रूरी क्रेडेंशियल सीधे आपके चुने हुए प्रदाता को भेजे जाते हैं। प्रदाता उन्हें अपनी गोपनीयता नीति के अनुसार संसाधित करता है। इन अनुरोधों पर शुल्क लग सकता है।",
            privacyDetailsLocal:"अनुवाद आपके डिवाइस पर होता है और शीर्षक AI प्रदाता को नहीं भेजे जाते। कुंजियाँ और सेटिंग इस ब्राउज़र में रहती हैं।  पहली बार इस्तेमाल करते समय Chrome भाषा पैक डाउनलोड कर सकता है।",
            testFailExtension:"एक्सटेंशन की बैकग्राउंड प्रक्रिया से संपर्क नहीं हो सका। एक्सटेंशन दोबारा लोड करें और फिर कोशिश करें।", testFailEmpty:"प्रदाता ने कोई अनुवाद नहीं लौटाया। दोबारा कोशिश करें या दूसरा मॉडल चुनें।", testFailResponse:"मॉडल ने अपेक्षित प्रारूप में उत्तर नहीं दिया। सुझाया गया मॉडल आज़माएँ।", testFailService:"प्रदाता अनुरोध पूरा नहीं कर सका। सेवा की स्थिति जाँचें और दोबारा कोशिश करें।",
            changesNotSaved:"बदलाव सहेजे नहीं गए। पिछली सेटिंग अभी भी लागू है।", diagnosticLabel:"समस्या की जानकारी", diagnosticTypeLabel:"प्रकार", diagnosticHttpLabel:"HTTP स्थिति", verifiedSaved:"जाँच पूरी हुई और सेटिंग सहेजी गई। यह खुले YouTube पेजों पर लागू होगी।"
        }
    };
    const verified = {en:"Verified","zh-Hans":"已验证",ja:"確認済み",ko:"확인 완료",th:"ตรวจสอบแล้ว",es:"Verificado",fr:"Vérifié",de:"Geprüft",pt:"Verificado",id:"Terverifikasi",vi:"Đã kiểm tra",ru:"Проверено",ar:"تم التحقق",hi:"जाँच पूरी"};
    Object.entries(verified).forEach(([code, value]) => { text[code].verifiedStatus = value; });
    const preview = {
        en: "Open the installed extension’s popup to test the configuration.",
        "zh-Hans": "请打开已安装扩展的弹窗来测试配置。",
        ja: "設定の動作確認はインストール済みの拡張機能のポップアップから行ってください。",
        ko: "설정 테스트는 설치된 확장 프로그램의 팝업에서 실행할 수 있습니다.",
        th: "ทดสอบการตั้งค่าได้จากป๊อปอัปของส่วนขยายที่ติดตั้งแล้วเท่านั้น",
        es: "Para probar la configuración, abre la ventana emergente de la extensión instalada.",
        fr: "Pour tester les réglages, ouvrez la fenêtre de l’extension installée.",
        de: "Öffne das Popup der installierten Erweiterung, um die Einstellungen zu testen.",
        pt: "Para testar a configuração, abra a janela pop-up da extensão instalada.",
        id: "Untuk menguji pengaturan, buka pop-up ekstensi yang sudah terpasang.",
        vi: "Để kiểm tra cấu hình, hãy mở cửa sổ bật lên của tiện ích đã cài đặt.",
        ru: "Чтобы проверить настройки, откройте всплывающее окно установленного расширения.",
        ar: "لاختبار الإعدادات، افتح النافذة المنبثقة للإضافة المثبّتة.",
        hi: "सेटिंग की जाँच करने के लिए इंस्टॉल किए गए एक्सटेंशन का पॉप-अप खोलें।"
    };
    Object.entries(preview).forEach(([code, value]) => { text[code].previewTestUnavailable = value; });
    text.de.feedback = "Rückmeldung";
    text.pt.feedback = "Comentários";
    text.fr.diagnosticTypeLabel = "Type d’erreur";
    const preferenceKeys = ["showTags", "bilingualOrder", "translatedFirst", "originalFirst", "skipLanguages", "skipLanguagesHint",
        "copyDiagnostics", "diagnosticsCopied", "diagnosticsCopyFailed", "rateInStore", "dismissReview"];
    const preferences = {
        en: ["Show category tags", "Title order", "Translation first", "Original first", "Also skip languages", "Your target language is always skipped automatically.", "Copy diagnostics", "Diagnostics copied.", "Couldn’t copy diagnostics. Try again.", "Rate on the Chrome Web Store", "Don’t show again"],
        "zh-Hans": ["显示分类标签", "双语显示顺序", "译文在上", "原文在上", "额外跳过的语言", "目标语言已自动跳过（本机与 AI 通用）", "复制诊断信息", "诊断信息已复制。", "无法复制诊断信息，请重试。", "去商店评分", "不再提示"],
        ja: ["カテゴリタグを表示", "タイトルの表示順", "翻訳を上に表示", "原文を上に表示", "追加でスキップする言語", "翻訳先の言語は常に自動でスキップされます。", "診断情報をコピー", "診断情報をコピーしました。", "診断情報をコピーできませんでした。再試行してください。", "Chrome ウェブストアで評価する", "今後表示しない"],
        ko: ["카테고리 태그 표시", "제목 표시 순서", "번역문 먼저", "원문 먼저", "추가로 건너뛸 언어", "번역 대상 언어는 항상 자동으로 건너뜁니다.", "진단 정보 복사", "진단 정보를 복사했습니다.", "진단 정보를 복사하지 못했습니다. 다시 시도하세요.", "Chrome 웹 스토어에서 평가하기", "다시 표시하지 않기"],
        th: ["แสดงแท็กหมวดหมู่", "ลำดับการแสดงชื่อ", "คำแปลอยู่ด้านบน", "ต้นฉบับอยู่ด้านบน", "ข้ามภาษาเพิ่มเติม", "ระบบข้ามภาษาปลายทางให้อัตโนมัติเสมอ", "คัดลอกข้อมูลการวินิจฉัย", "คัดลอกข้อมูลการวินิจฉัยแล้ว", "คัดลอกข้อมูลการวินิจฉัยไม่ได้ โปรดลองอีกครั้ง", "ให้คะแนนใน Chrome เว็บสโตร์", "ไม่ต้องแสดงอีก"],
        es: ["Mostrar etiquetas de categoría", "Orden de los títulos", "Traducción arriba", "Original arriba", "Omitir también idiomas", "Tu idioma de destino siempre se omite automáticamente.", "Copiar datos de diagnóstico", "Datos de diagnóstico copiados.", "No se pudieron copiar los datos de diagnóstico. Inténtalo de nuevo.", "Valorar en Chrome Web Store", "No volver a mostrar"],
        fr: ["Afficher les étiquettes de catégorie", "Ordre des titres", "Traduction en premier", "Original en premier", "Ignorer aussi ces langues", "La langue cible est toujours ignorée automatiquement.", "Copier les données de diagnostic", "Données de diagnostic copiées.", "Impossible de copier les données de diagnostic. Réessayez.", "Noter sur le Chrome Web Store", "Ne plus afficher"],
        de: ["Kategorie-Tags anzeigen", "Reihenfolge der Titel", "Übersetzung zuerst", "Original zuerst", "Weitere Sprachen überspringen", "Deine Zielsprache wird immer automatisch übersprungen.", "Diagnosedaten kopieren", "Diagnosedaten wurden kopiert.", "Diagnosedaten konnten nicht kopiert werden. Versuche es erneut.", "Im Chrome Web Store bewerten", "Nicht mehr anzeigen"],
        pt: ["Mostrar etiquetas de categoria", "Ordem dos títulos", "Tradução primeiro", "Original primeiro", "Ignorar também idiomas", "O idioma de destino é sempre ignorado automaticamente.", "Copiar dados de diagnóstico", "Dados de diagnóstico copiados.", "Não foi possível copiar os dados de diagnóstico. Tente novamente.", "Avaliar na Chrome Web Store", "Não mostrar novamente"],
        id: ["Tampilkan tag kategori", "Urutan judul", "Terjemahan di atas", "Judul asli di atas", "Lewati juga bahasa lain", "Bahasa tujuan selalu dilewati secara otomatis.", "Salin informasi diagnostik", "Informasi diagnostik disalin.", "Informasi diagnostik tidak dapat disalin. Coba lagi.", "Beri nilai di Chrome Web Store", "Jangan tampilkan lagi"],
        vi: ["Hiện nhãn thể loại", "Thứ tự hiển thị tiêu đề", "Bản dịch ở trên", "Bản gốc ở trên", "Bỏ qua thêm ngôn ngữ", "Ngôn ngữ đích luôn được tự động bỏ qua.", "Sao chép thông tin chẩn đoán", "Đã sao chép thông tin chẩn đoán.", "Không thể sao chép thông tin chẩn đoán. Hãy thử lại.", "Đánh giá trên Cửa hàng Chrome trực tuyến", "Không hiện lại"],
        ru: ["Показывать метки категорий", "Порядок заголовков", "Сначала перевод", "Сначала оригинал", "Дополнительно пропускать языки", "Целевой язык всегда пропускается автоматически.", "Скопировать данные диагностики", "Данные диагностики скопированы.", "Не удалось скопировать данные диагностики. Попробуйте ещё раз.", "Оценить в Интернет-магазине Chrome", "Больше не показывать"],
        ar: ["إظهار وسوم الفئات", "ترتيب العناوين", "الترجمة أولًا", "الأصل أولًا", "تخطّي لغات إضافية", "يتم تخطّي لغة الترجمة المستهدفة تلقائيًا دائمًا.", "نسخ معلومات التشخيص", "نُسخت معلومات التشخيص.", "تعذّر نسخ معلومات التشخيص. حاول مرة أخرى.", "قيّم الإضافة في سوق Chrome الإلكتروني", "عدم الإظهار مجددًا"],
        hi: ["श्रेणी के टैग दिखाएँ", "शीर्षकों का क्रम", "अनुवाद ऊपर", "मूल शीर्षक ऊपर", "अतिरिक्त भाषाएँ छोड़ें", "आपकी लक्ष्य भाषा हमेशा अपने-आप छोड़ दी जाती है।", "निदान की जानकारी कॉपी करें", "निदान की जानकारी कॉपी हो गई।", "निदान की जानकारी कॉपी नहीं हो सकी। दोबारा कोशिश करें।", "Chrome वेब स्टोर पर रेटिंग दें", "फिर न दिखाएँ"]
    };
    for (const [code, values] of Object.entries(preferences)) {
        preferenceKeys.forEach((key, index) => { text[code][key] = values[index]; });
    }
    const UI_TEXT = {
        en: {
            appTitle: "AI Title Translator",
            brandSubtitle: "AI model settings",
            openDocs: "Open project docs",
            masterLabel: "Translation",
            masterDesc: "Automatically translate YouTube video titles",
            uiLanguageLabel: "Interface language",
            targetLanguageLabel: "Translate titles into",
            providerTitle: "2. Choose AI provider",
            modelTitle: "3. Model settings",
            modelVersionLabel: "Model version",
            apiEndpointLabel: "API endpoint",
            modelNameLabel: "Model name",
            apiKeyPlaceholder: "Paste your API key...",
            toggleKey: "Show or hide API Key",
            saveSettings: "Save settings",
            testingConfig: "Testing current configuration...",
            testFailed: "Test failed. Check the key, model, endpoint, or provider quota.",
            testFailAuth: "Invalid API key",
            testFailQuota: "Quota exhausted or rate limited",
            testFailModel: "Model name may be wrong",
            testFailNetwork: "Network or provider error",
            saved: "Saved",
            feedback: "Feedback",
            supportDeveloper: "Support developer",

            helpCustom: "View custom endpoint guide",
            enabled: "Translation is on. Refresh YouTube to apply.",
            paused: "Translation paused",
            manualModelHint: "Enter a model ID supported by this provider",
            customModelOption: "Other model (enter manually)",
            endpointInvalid: "API endpoint format is invalid",
            endpointHttps: "Custom endpoints must use HTTPS. Localhost debugging may use HTTP.",
            permissionDenied: "Host permission was not granted",
            keyRequired: "API Key is required",
            modelRequired: "Choose a model version or enter a model name",
            savedRefresh: "Saved. Refresh YouTube to apply.",
            apiUrlPlaceholder: "Example: https://openrouter.ai/api/v1/chat/completions",
            customModelPlaceholder: "Example: openai/gpt-6-luna or anthropic/claude-sonnet-5-5",
            manualModelPlaceholder: "Enter a supported model ID",
            tierRecommended: "recommended",
            clearCache: "Clear translation cache",
            cacheCleared: "Cache cleared",
        },
        "zh-Hans": {
            appTitle: "YouTube 标题翻译",
            brandSubtitle: "AI 模型配置中心",
            openDocs: "打开项目说明",
            masterLabel: "翻译开关",
            masterDesc: "在 YouTube 页面上自动翻译视频标题",
            uiLanguageLabel: "界面语言",
            targetLanguageLabel: "将标题翻译成",
            providerTitle: "2. 选择 AI 服务商",
            modelTitle: "3. 模型配置",
            modelVersionLabel: "模型版本",
            apiEndpointLabel: "API 接口地址",
            modelNameLabel: "模型名称",
            apiKeyPlaceholder: "粘贴你的密钥...",
            toggleKey: "显示或隐藏 API Key",
            saveSettings: "保存设置",
            testingConfig: "正在测试当前配置...",
            testFailed: "测试失败，请检查 Key、模型、接口地址或服务商额度",
            testFailAuth: "Key 无效，请检查 API Key",
            testFailQuota: "余额不足或被限流",
            testFailModel: "模型名可能错误，请检查模型版本",
            testFailNetwork: "网络或服务商异常，请稍后重试",
            saved: "已保存",
            feedback: "反馈建议",
            supportDeveloper: "支持开发者",

            helpCustom: "查看自定义端点说明",
            enabled: "翻译已开启，刷新 YouTube 后生效",
            paused: "翻译已暂停",
            manualModelHint: "请输入该服务商支持的模型 ID",
            customModelOption: "其他（手动输入模型名）",
            endpointInvalid: "API Endpoint 格式不正确",
            endpointHttps: "自定义端点必须使用 HTTPS；本机 localhost 调试可使用 HTTP",
            permissionDenied: "未授予该域名访问权限，无法调用",
            keyRequired: "必须填写 API Key",
            modelRequired: "请填写模型名称，或从模型版本中选择一个预设",
            savedRefresh: "保存成功，请刷新 YouTube 页面",
            apiUrlPlaceholder: "例如：https://openrouter.ai/api/v1/chat/completions",
            customModelPlaceholder: "例如：openai/gpt-6-luna、anthropic/claude-sonnet-5-5",
            manualModelPlaceholder: "填写服务商支持的模型 ID",
            tierRecommended: "推荐",
            clearCache: "清除翻译缓存",
            cacheCleared: "缓存已清除",
        }
    };

    [
        ["ja", "AI タイトル翻訳", "AI モデル設定", "インターフェース言語", "タイトルの翻訳先", "保存", "保存しました"],
        ["ko", "AI 제목 번역", "AI 모델 설정", "인터페이스 언어", "제목 번역 대상", "저장", "저장됨"],
        ["th", "แปลชื่อด้วย AI", "การตั้งค่าโมเดล AI", "ภาษาของส่วนขยาย", "แปลชื่อเป็น", "บันทึก", "บันทึกแล้ว"],
        ["es", "Traductor de títulos con IA", "Configuración del modelo de IA", "Idioma de la interfaz", "Traducir títulos a", "Guardar", "Guardado"],
        ["fr", "Traducteur de titres IA", "Paramètres du modèle IA", "Langue de l'interface", "Traduire les titres en", "Enregistrer", "Enregistré"],
        ["de", "KI-Titelübersetzer", "KI-Modell-Einstellungen", "Sprache der Oberfläche", "Titel übersetzen in", "Speichern", "Gespeichert"],
        ["pt", "Tradutor de títulos com IA", "Configurações do modelo de IA", "Idioma da interface", "Traduzir títulos para", "Salvar", "Salvo"],
        ["id", "Penerjemah Judul AI", "Pengaturan model AI", "Bahasa antarmuka", "Terjemahkan judul ke", "Simpan", "Tersimpan"],
        ["vi", "Dịch tiêu đề AI", "Cài đặt mô hình AI", "Ngôn ngữ giao diện", "Dịch tiêu đề sang", "Lưu", "Đã lưu"],
        ["ru", "AI-переводчик заголовков", "Настройки модели AI", "Язык интерфейса", "Переводить заголовки на", "Сохранить", "Сохранено"],
        ["ar", "مترجم العناوين بالذكاء الاصطناعي", "إعدادات نموذج الذكاء الاصطناعي", "لغة الواجهة", "ترجمة العناوين إلى", "حفظ", "تم الحفظ"],
        ["hi", "AI शीर्षक अनुवादक", "AI मॉडल सेटिंग", "इंटरफ़ेस भाषा", "शीर्षक का अनुवाद", "सहेजें", "सहेजा गया"]
    ].forEach(([code, appTitle, brandSubtitle, uiLanguageLabel, targetLanguageLabel, saveSettings, saved]) => {
        UI_TEXT[code] = {
            appTitle,
            brandSubtitle,
            uiLanguageLabel,
            targetLanguageLabel,
            saveSettings,
            saved
        };
    });

    Object.assign(UI_TEXT.ja, {
        masterLabel: "翻訳", masterDesc: "YouTube 動画タイトルを自動翻訳",
        providerTitle: "2. AI プロバイダーを選択", modelTitle: "3. モデル設定", modelVersionLabel: "モデルバージョン",
        apiEndpointLabel: "API エンドポイント",
        modelNameLabel: "モデル名", apiKeyPlaceholder: "API キーを貼り付け...", feedback: "フィードバック",
        supportDeveloper: "開発者を支援",
        savedRefresh: "保存しました。YouTube を更新してください。"
    });
    Object.assign(UI_TEXT.ko, {
        masterLabel: "번역", masterDesc: "YouTube 동영상 제목 자동 번역",
        providerTitle: "2. AI 제공업체 선택", modelTitle: "3. 모델 설정", modelVersionLabel: "모델 버전",
        apiEndpointLabel: "API 엔드포인트",
        modelNameLabel: "모델 이름", apiKeyPlaceholder: "API 키 붙여넣기...", feedback: "피드백",
        supportDeveloper: "개발자 지원",
        savedRefresh: "저장됨. YouTube를 새로고침하세요."
    });
    Object.assign(UI_TEXT.th, {
        masterLabel: "การแปล", masterDesc: "แปลชื่อวิดีโอ YouTube อัตโนมัติ",
        providerTitle: "2. เลือกผู้ให้บริการ AI", modelTitle: "3. ตั้งค่าโมเดล", modelVersionLabel: "เวอร์ชันโมเดล",
        apiEndpointLabel: "เอนด์พอยต์ API",
        modelNameLabel: "ชื่อโมเดล", apiKeyPlaceholder: "วาง API Key...", feedback: "ข้อเสนอแนะ",
        supportDeveloper: "สนับสนุนนักพัฒนา",
        savedRefresh: "บันทึกแล้ว โปรดรีเฟรช YouTube"
    });
    Object.assign(UI_TEXT.es, {
        masterLabel: "Traducción", masterDesc: "Traduce automáticamente títulos de YouTube",
        providerTitle: "2. Elegir proveedor de IA", modelTitle: "3. Ajustes del modelo", modelVersionLabel: "Versión del modelo",
        apiEndpointLabel: "Endpoint API",
        modelNameLabel: "Nombre del modelo", apiKeyPlaceholder: "Pega tu API Key...", feedback: "Comentarios",
        supportDeveloper: "Apoyar al desarrollador",
        savedRefresh: "Guardado. Actualiza YouTube para aplicar."
    });
    Object.assign(UI_TEXT.fr, {
        masterLabel: "Traduction", masterDesc: "Traduit automatiquement les titres YouTube",
        providerTitle: "2. Choisir le fournisseur IA", modelTitle: "3. Paramètres du modèle", modelVersionLabel: "Version du modèle",
        apiEndpointLabel: "Endpoint API",
        modelNameLabel: "Nom du modèle", apiKeyPlaceholder: "Collez votre clé API...", feedback: "Retour",
        supportDeveloper: "Soutenir le développeur",
        savedRefresh: "Enregistré. Actualisez YouTube."
    });
    Object.assign(UI_TEXT.de, {
        masterLabel: "Übersetzung", masterDesc: "YouTube-Videotitel automatisch übersetzen",
        providerTitle: "2. KI-Anbieter wählen", modelTitle: "3. Modelleinstellungen", modelVersionLabel: "Modellversion",
        apiEndpointLabel: "API-Endpunkt",
        modelNameLabel: "Modellname", apiKeyPlaceholder: "API Key einfügen...", feedback: "Feedback",
        supportDeveloper: "Entwickler unterstützen",
        savedRefresh: "Gespeichert. YouTube aktualisieren."
    });
    Object.assign(UI_TEXT.pt, {
        masterLabel: "Tradução", masterDesc: "Traduz automaticamente títulos do YouTube",
        providerTitle: "2. Escolher provedor de IA", modelTitle: "3. Configurações do modelo", modelVersionLabel: "Versão do modelo",
        apiEndpointLabel: "Endpoint da API",
        modelNameLabel: "Nome do modelo", apiKeyPlaceholder: "Cole sua API Key...", feedback: "Feedback",
        supportDeveloper: "Apoiar desenvolvedor",
        savedRefresh: "Salvo. Atualize o YouTube."
    });
    Object.assign(UI_TEXT.id, {
        masterLabel: "Terjemahan", masterDesc: "Terjemahkan judul video YouTube otomatis",
        providerTitle: "2. Pilih penyedia AI", modelTitle: "3. Pengaturan model", modelVersionLabel: "Model",
        apiEndpointLabel: "Endpoint API",
        modelNameLabel: "Nama model", apiKeyPlaceholder: "Tempel API Key...", feedback: "Masukan",
        supportDeveloper: "Dukung pengembang",
        savedRefresh: "Tersimpan. Segarkan YouTube."
    });
    Object.assign(UI_TEXT.vi, {
        masterLabel: "Dịch", masterDesc: "Tự động dịch tiêu đề video YouTube",
        providerTitle: "2. Chọn nhà cung cấp AI", modelTitle: "3. Cài đặt mô hình", modelVersionLabel: "Phiên bản mô hình",
        apiEndpointLabel: "Endpoint API",
        modelNameLabel: "Tên mô hình", apiKeyPlaceholder: "Dán API Key...", feedback: "Phản hồi",
        supportDeveloper: "Ủng hộ nhà phát triển",
        savedRefresh: "Đã lưu. Hãy làm mới YouTube."
    });
    Object.assign(UI_TEXT.ru, {
        masterLabel: "Перевод", masterDesc: "Автоматически переводить заголовки YouTube",
        providerTitle: "2. Выберите AI-провайдера", modelTitle: "3. Настройки модели", modelVersionLabel: "Версия модели",
        apiEndpointLabel: "Адрес API",
        modelNameLabel: "Имя модели", apiKeyPlaceholder: "Вставьте API Key...", feedback: "Обратная связь",
        supportDeveloper: "Поддержать разработчика",
        savedRefresh: "Сохранено. Обновите YouTube."
    });
    Object.assign(UI_TEXT.ar, {
        masterLabel: "الترجمة", masterDesc: "ترجمة عناوين YouTube تلقائيا",
        providerTitle: "2. اختر مزود الذكاء الاصطناعي", modelTitle: "3. إعدادات النموذج", modelVersionLabel: "إصدار النموذج",
        apiEndpointLabel: "نقطة نهاية API",
        modelNameLabel: "اسم النموذج", apiKeyPlaceholder: "الصق API Key...", feedback: "ملاحظات",
        supportDeveloper: "دعم المطور",
        savedRefresh: "تم الحفظ. حدّث YouTube."
    });
    Object.assign(UI_TEXT.hi, {
        masterLabel: "अनुवाद", masterDesc: "YouTube वीडियो शीर्षक अपने आप अनुवाद करें",
        providerTitle: "2. AI प्रदाता चुनें", modelTitle: "3. मॉडल सेटिंग", modelVersionLabel: "मॉडल संस्करण",
        apiEndpointLabel: "API पता",
        modelNameLabel: "मॉडल नाम", apiKeyPlaceholder: "API Key पेस्ट करें...", feedback: "फ़ीडबैक",
        supportDeveloper: "डेवलपर का समर्थन करें",
        savedRefresh: "सहेजा गया। YouTube रीफ़्रेश करें।"
    });

    const SETTINGS_TEXT_KEYS = [
        "modeTitle", "modeLocal", "modeLocalDesc", "modeAi", "modeAiDesc", "localNotice",
        "moreSettings", "testAndSave", "saveOnly", "draftStatus", "savedStatus", "verifiedStatus",
        "unconfiguredStatus", "verifiedProvider", "savingSettings", "saveFailed", "testFailParameter",
        "testFailResponse", "tierPreview", "tierFree", "modelIdLabel", "brandSubtitle",
        "providerTitle", "modelVersionLabel", "savedRefresh"
    ];
    const SETTINGS_TEXT = {
        en: ["Translation mode", "On-device", "Free · no API key", "AI translation", "Context-aware · API key", "Uses Chrome’s on-device translator. A supported browser and language pair are required; the first use may download language packs.", "More settings", "Test & save", "Save only", "Unsaved changes", "Key saved", "Test passed", "No key saved", "Last test passed: {date}", "Saving…", "Could not save settings. Please try again.", "The model rejected this request configuration. Try another model or check your custom endpoint.", "No usable translation received. Try a recommended model.", "preview", "free", "API model ID", "Translation settings", "AI provider", "Model", "Saved. Settings apply to open YouTube pages."],
        "zh-Hans": ["翻译方式", "本机翻译", "免费 · 无需 Key", "AI 翻译", "理解语境 · 需要 Key", "使用 Chrome 内置设备端翻译，需要受支持的浏览器和语言对；首次使用可能下载语言包。", "更多设置", "测试并保存", "仅保存", "有未保存更改", "Key 已保存", "测试通过", "尚未保存 Key", "上次测试通过：{date}", "正在保存…", "保存失败，请重试。", "模型不接受此请求配置，请切换模型或检查自定义接口。", "未收到可用译文，请尝试推荐模型。", "预览", "免费", "API 模型 ID", "翻译设置", "AI 服务商", "模型", "已保存，设置会应用到已打开的 YouTube 页面。"],
        ja: ["翻訳方式", "端末内翻訳", "無料 · キー不要", "AI 翻訳", "文脈を理解 · キー必要", "Chrome の端末内翻訳を使用します。対応ブラウザーと言語ペアが必要です。初回は言語パックをダウンロードする場合があります。", "その他の設定", "テストして保存", "保存のみ", "未保存の変更", "キー保存済み", "テスト成功", "キー未保存", "前回のテスト成功：{date}", "保存中…", "保存できませんでした。再試行してください。", "モデルがこの設定を受け付けません。別のモデルやカスタム接続先を確認してください。", "有効な翻訳を受信できませんでした。推奨モデルをお試しください。", "プレビュー", "無料", "API モデル ID", "翻訳設定", "AI プロバイダー", "モデル", "保存しました。開いている YouTube ページに適用されます。"],
        ko: ["번역 방식", "기기 내 번역", "무료 · 키 불필요", "AI 번역", "문맥 이해 · 키 필요", "Chrome의 기기 내 번역을 사용합니다. 지원 브라우저와 언어 조합이 필요하며, 처음 사용 시 언어 팩을 다운로드할 수 있습니다.", "추가 설정", "테스트 후 저장", "저장만 하기", "저장하지 않은 변경", "키 저장됨", "테스트 통과", "저장된 키 없음", "마지막 테스트 통과: {date}", "저장 중…", "저장하지 못했습니다. 다시 시도하세요.", "모델이 이 요청 설정을 거부했습니다. 다른 모델이나 사용자 지정 엔드포인트를 확인하세요.", "사용 가능한 번역을 받지 못했습니다. 권장 모델을 사용해 보세요.", "미리보기", "무료", "API 모델 ID", "번역 설정", "AI 제공업체", "모델", "저장됨. 열려 있는 YouTube 페이지에 적용됩니다."],
        th: ["วิธีแปล", "แปลบนอุปกรณ์", "ฟรี · ไม่ต้องใช้คีย์", "แปลด้วย AI", "เข้าใจบริบท · ต้องใช้คีย์", "ใช้ระบบแปลบนอุปกรณ์ของ Chrome ต้องมีเบราว์เซอร์และคู่ภาษาที่รองรับ การใช้งานครั้งแรกอาจดาวน์โหลดชุดภาษา", "การตั้งค่าเพิ่มเติม", "ทดสอบและบันทึก", "บันทึกเท่านั้น", "มีการเปลี่ยนแปลงที่ยังไม่บันทึก", "บันทึกคีย์แล้ว", "ทดสอบผ่าน", "ยังไม่มีคีย์ที่บันทึก", "ทดสอบผ่านครั้งล่าสุด: {date}", "กำลังบันทึก…", "บันทึกไม่สำเร็จ โปรดลองอีกครั้ง", "โมเดลปฏิเสธการตั้งค่านี้ โปรดลองโมเดลอื่นหรือตรวจสอบปลายทางที่กำหนดเอง", "ไม่ได้รับคำแปลที่ใช้งานได้ โปรดลองโมเดลที่แนะนำ", "พรีวิว", "ฟรี", "ID โมเดล API", "การตั้งค่าการแปล", "ผู้ให้บริการ AI", "โมเดล", "บันทึกแล้ว การตั้งค่าจะใช้กับหน้า YouTube ที่เปิดอยู่"],
        es: ["Modo de traducción", "En el dispositivo", "Gratis · sin clave", "Traducción con IA", "Entiende el contexto · requiere clave", "Usa el traductor local de Chrome. Se necesitan un navegador y un par de idiomas compatibles; el primer uso puede descargar paquetes de idiomas.", "Más ajustes", "Probar y guardar", "Solo guardar", "Cambios sin guardar", "Clave guardada", "Prueba superada", "Sin clave guardada", "Última prueba superada: {date}", "Guardando…", "No se pudo guardar. Inténtalo de nuevo.", "El modelo rechazó esta configuración. Prueba otro modelo o revisa el endpoint personalizado.", "No se recibió una traducción válida. Prueba un modelo recomendado.", "vista previa", "gratis", "ID del modelo API", "Ajustes de traducción", "Proveedor de IA", "Modelo", "Guardado. Los ajustes se aplican a las páginas de YouTube abiertas."],
        fr: ["Mode de traduction", "Sur l’appareil", "Gratuit · sans clé", "Traduction IA", "Comprend le contexte · clé requise", "Utilise la traduction locale de Chrome. Un navigateur et une paire de langues compatibles sont nécessaires ; des packs linguistiques peuvent être téléchargés à la première utilisation.", "Plus de paramètres", "Tester et enregistrer", "Enregistrer seulement", "Modifications non enregistrées", "Clé enregistrée", "Test réussi", "Aucune clé enregistrée", "Dernier test réussi : {date}", "Enregistrement…", "Échec de l’enregistrement. Réessayez.", "Le modèle a refusé cette configuration. Essayez un autre modèle ou vérifiez votre point de terminaison personnalisé.", "Aucune traduction exploitable reçue. Essayez un modèle recommandé.", "aperçu", "gratuit", "ID du modèle API", "Paramètres de traduction", "Fournisseur IA", "Modèle", "Enregistré. Les paramètres s’appliquent aux pages YouTube ouvertes."],
        de: ["Übersetzungsmodus", "Auf dem Gerät", "Kostenlos · ohne Schlüssel", "KI-Übersetzung", "Versteht Kontext · Schlüssel nötig", "Nutzt Chromes lokale Übersetzung. Ein unterstützter Browser und ein verfügbares Sprachpaar sind nötig; beim ersten Einsatz können Sprachpakete heruntergeladen werden.", "Weitere Einstellungen", "Testen und speichern", "Nur speichern", "Ungespeicherte Änderungen", "Schlüssel gespeichert", "Test bestanden", "Kein Schlüssel gespeichert", "Letzter erfolgreicher Test: {date}", "Wird gespeichert…", "Speichern fehlgeschlagen. Bitte erneut versuchen.", "Das Modell hat diese Konfiguration abgelehnt. Anderes Modell ausprobieren oder eigenen Endpunkt prüfen.", "Keine nutzbare Übersetzung erhalten. Bitte ein empfohlenes Modell versuchen.", "Vorschau", "kostenlos", "API-Modell-ID", "Übersetzungseinstellungen", "KI-Anbieter", "Modell", "Gespeichert. Die Einstellungen gelten für offene YouTube-Seiten."],
        pt: ["Modo de tradução", "No dispositivo", "Grátis · sem chave", "Tradução com IA", "Entende o contexto · exige chave", "Usa a tradução local do Chrome. É necessário um navegador e um par de idiomas compatíveis; o primeiro uso pode baixar pacotes de idiomas.", "Mais configurações", "Testar e salvar", "Apenas salvar", "Alterações não salvas", "Chave salva", "Teste aprovado", "Nenhuma chave salva", "Último teste aprovado: {date}", "Salvando…", "Não foi possível salvar. Tente novamente.", "O modelo recusou esta configuração. Tente outro modelo ou verifique o endpoint personalizado.", "Nenhuma tradução válida recebida. Tente um modelo recomendado.", "prévia", "grátis", "ID do modelo API", "Configurações de tradução", "Provedor de IA", "Modelo", "Salvo. As configurações se aplicam às páginas do YouTube abertas."],
        id: ["Mode terjemahan", "Di perangkat", "Gratis · tanpa kunci", "Terjemahan AI", "Memahami konteks · perlu kunci", "Menggunakan penerjemah lokal Chrome. Memerlukan browser dan pasangan bahasa yang didukung; penggunaan pertama mungkin mengunduh paket bahasa.", "Pengaturan lainnya", "Uji dan simpan", "Simpan saja", "Perubahan belum disimpan", "Kunci tersimpan", "Uji berhasil", "Belum ada kunci tersimpan", "Uji terakhir berhasil: {date}", "Menyimpan…", "Tidak dapat menyimpan. Coba lagi.", "Model menolak konfigurasi ini. Coba model lain atau periksa endpoint khusus.", "Tidak ada terjemahan yang dapat digunakan. Coba model yang direkomendasikan.", "pratinjau", "gratis", "ID model API", "Pengaturan terjemahan", "Penyedia AI", "Versi model", "Tersimpan. Pengaturan berlaku pada halaman YouTube yang terbuka."],
        vi: ["Chế độ dịch", "Trên thiết bị", "Miễn phí · không cần khóa", "Dịch bằng AI", "Hiểu ngữ cảnh · cần khóa", "Sử dụng bản dịch cục bộ của Chrome. Cần trình duyệt và cặp ngôn ngữ được hỗ trợ; lần đầu có thể tải gói ngôn ngữ.", "Cài đặt khác", "Kiểm tra và lưu", "Chỉ lưu", "Thay đổi chưa lưu", "Đã lưu khóa", "Kiểm tra thành công", "Chưa lưu khóa", "Lần kiểm tra thành công: {date}", "Đang lưu…", "Không thể lưu. Vui lòng thử lại.", "Mô hình từ chối cấu hình này. Hãy thử mô hình khác hoặc kiểm tra điểm cuối tùy chỉnh.", "Chưa nhận được bản dịch hợp lệ. Hãy thử mô hình được đề xuất.", "xem trước", "miễn phí", "ID mô hình API", "Cài đặt dịch", "Nhà cung cấp AI", "Mô hình", "Đã lưu. Cài đặt áp dụng cho các trang YouTube đang mở."],
        ru: ["Режим перевода", "На устройстве", "Бесплатно · без ключа", "Перевод с ИИ", "Учитывает контекст · нужен ключ", "Используется локальный переводчик Chrome. Нужны поддерживаемый браузер и языковая пара; при первом запуске могут загружаться языковые пакеты.", "Другие настройки", "Проверить и сохранить", "Только сохранить", "Есть несохранённые изменения", "Ключ сохранён", "Проверка пройдена", "Ключ не сохранён", "Последняя успешная проверка: {date}", "Сохранение…", "Не удалось сохранить. Попробуйте ещё раз.", "Модель отклонила эту конфигурацию. Выберите другую модель или проверьте свой endpoint.", "Не получен пригодный перевод. Попробуйте рекомендуемую модель.", "предварительная", "бесплатно", "ID модели API", "Настройки перевода", "Провайдер ИИ", "Модель", "Сохранено. Настройки применяются к открытым страницам YouTube."],
        ar: ["وضع الترجمة", "على الجهاز", "مجاني · دون مفتاح", "ترجمة بالذكاء الاصطناعي", "تفهم السياق · تتطلب مفتاحًا", "يستخدم مترجم Chrome المحلي. يلزم متصفح وزوج لغات مدعومان؛ قد يتم تنزيل حزم لغات عند الاستخدام الأول.", "إعدادات إضافية", "اختبار وحفظ", "حفظ فقط", "تغييرات غير محفوظة", "المفتاح محفوظ", "نجح الاختبار", "لا يوجد مفتاح محفوظ", "آخر اختبار ناجح: {date}", "جارٍ الحفظ…", "تعذر الحفظ. حاول مرة أخرى.", "رفض النموذج إعدادات هذا الطلب. جرّب نموذجًا آخر أو تحقق من نقطة الاتصال المخصصة.", "لم تصل ترجمة صالحة. جرّب نموذجًا موصى به.", "معاينة", "مجاني", "معرّف نموذج API", "إعدادات الترجمة", "مزود الذكاء الاصطناعي", "النموذج", "تم الحفظ. تُطبّق الإعدادات على صفحات YouTube المفتوحة."],
        hi: ["अनुवाद का तरीका", "डिवाइस पर", "मुफ़्त · कुंजी नहीं चाहिए", "AI अनुवाद", "संदर्भ समझता है · कुंजी चाहिए", "Chrome के स्थानीय अनुवादक का उपयोग करता है। समर्थित ब्राउज़र और भाषा जोड़ी चाहिए; पहली बार भाषा पैक डाउनलोड हो सकते हैं।", "अन्य सेटिंग", "जाँचें और सहेजें", "केवल सहेजें", "बदलाव सहेजे नहीं गए", "कुंजी सहेजी गई", "जाँच सफल", "कोई कुंजी सहेजी नहीं गई", "पिछली सफल जाँच: {date}", "सहेजा जा रहा है…", "सहेजा नहीं जा सका। फिर कोशिश करें।", "मॉडल ने यह कॉन्फ़िगरेशन अस्वीकार किया। दूसरा मॉडल आज़माएँ या कस्टम एंडपॉइंट जाँचें।", "उपयोगी अनुवाद नहीं मिला। अनुशंसित मॉडल आज़माएँ।", "पूर्वावलोकन", "मुफ़्त", "API मॉडल ID", "अनुवाद सेटिंग", "AI प्रदाता", "मॉडल", "सहेजा गया। सेटिंग खुले YouTube पृष्ठों पर लागू होती हैं।"]
    };
    Object.entries(SETTINGS_TEXT).forEach(([code, values]) => {
        SETTINGS_TEXT_KEYS.forEach((key, index) => { UI_TEXT[code][key] = values[index]; });
    });
    const RECOMMENDED_TEXT = { en:"recommended", "zh-Hans":"推荐", ja:"推奨", ko:"권장", th:"แนะนำ",
        es:"recomendado", fr:"recommandé", de:"empfohlen", pt:"recomendado", id:"direkomendasikan",
        vi:"đề xuất", ru:"рекомендуется", ar:"موصى به", hi:"अनुशंसित" };
    Object.entries(RECOMMENDED_TEXT).forEach(([code, label]) => { UI_TEXT[code].tierRecommended = label; });
    // 辅助提示也使用当前界面语言，避免手动模型和错误提示回落到英文。
    const AUXILIARY_TEXT_KEYS = ["toggleKey", "openDocs", "testingConfig", "testFailed", "testFailAuth",
        "testFailQuota", "testFailModel", "testFailNetwork", "enabled", "paused", "manualModelHint",
        "customModelOption", "endpointInvalid", "endpointHttps", "permissionDenied", "keyRequired",
        "modelRequired", "manualModelPlaceholder", "clearCache", "cacheCleared", "getApiKey", "helpCustom", "examplePlaceholder"];
    const AUXILIARY_TEXT = {
        en: ["Show or hide API Key", "Open project docs", "Testing current configuration…", "Test failed. Check the key, model, endpoint, or provider quota.", "Invalid API key", "Quota exhausted or rate limited", "Model unavailable. Check its ID and your account’s access.", "Network or provider error. Please try again.", "Translation enabled", "Translation paused", "Enter a model ID supported by this provider", "Other model (enter manually)", "Invalid API endpoint", "Custom endpoints require HTTPS. Localhost may use HTTP.", "Host access permission was not granted", "API Key is required", "Choose a model or enter its ID", "Enter a supported model ID", "Clear translation cache", "Cache cleared", "Get a key from {provider}", "View custom endpoint guide", "Example: {value}"],
        "zh-Hans": ["显示或隐藏 API Key", "打开项目说明", "正在测试当前配置…", "测试失败，请检查 Key、模型、接口地址或服务商额度。", "Key 无效，请检查 API Key", "余额不足或被限流", "模型不可用，请检查模型 ID 和账号访问权限。", "网络或服务商异常，请重试。", "翻译已开启", "翻译已暂停", "请输入该服务商支持的模型 ID", "其他（手动输入模型名）", "API 接口地址格式不正确", "自定义端点必须使用 HTTPS；本机 localhost 可使用 HTTP。", "未授予该域名访问权限", "必须填写 API Key", "请选择模型或填写模型 ID", "填写服务商支持的模型 ID", "清除翻译缓存", "缓存已清除", "前往 {provider} 获取 Key", "查看自定义端点说明", "例如：{value}"],
        ja: ["API キーを表示・非表示", "プロジェクトの説明を開く", "現在の設定をテスト中…", "テストに失敗しました。キー、モデル、接続先、利用枠を確認してください。", "API キーが無効です", "利用枠不足またはレート制限", "モデルを利用できません。ID とアカウントの権限を確認してください。", "ネットワークまたはプロバイダーのエラー。再試行してください。", "翻訳を有効にしました", "翻訳を一時停止しました", "このプロバイダーが対応するモデル ID を入力してください", "その他のモデル（手動入力）", "API 接続先が無効です", "カスタム接続先には HTTPS が必要です。localhost は HTTP も使用できます。", "接続先へのアクセスが許可されませんでした", "API キーが必要です", "モデルを選択するか ID を入力してください", "対応するモデル ID を入力", "翻訳キャッシュを削除", "キャッシュを削除しました", "{provider} でキーを取得", "カスタム接続先の説明を見る", "例：{value}"],
        ko: ["API 키 표시 또는 숨기기", "프로젝트 설명 열기", "현재 설정 테스트 중…", "테스트에 실패했습니다. 키, 모델, 엔드포인트 또는 사용 한도를 확인하세요.", "API 키가 유효하지 않습니다", "사용 한도 소진 또는 요청 속도 제한", "모델을 사용할 수 없습니다. ID와 계정 권한을 확인하세요.", "네트워크 또는 제공업체 오류입니다. 다시 시도하세요.", "번역이 활성화되었습니다", "번역이 일시 중지되었습니다", "이 제공업체가 지원하는 모델 ID를 입력하세요", "다른 모델 (직접 입력)", "API 엔드포인트가 유효하지 않습니다", "사용자 지정 엔드포인트에는 HTTPS가 필요합니다. localhost는 HTTP를 사용할 수 있습니다.", "호스트 접근 권한이 허용되지 않았습니다", "API 키가 필요합니다", "모델을 선택하거나 ID를 입력하세요", "지원되는 모델 ID 입력", "번역 캐시 삭제", "캐시가 삭제되었습니다", "{provider}에서 키 받기", "사용자 지정 엔드포인트 안내 보기", "예: {value}"],
        th: ["แสดงหรือซ่อน API Key", "เปิดเอกสารโครงการ", "กำลังทดสอบการตั้งค่าปัจจุบัน…", "ทดสอบไม่สำเร็จ โปรดตรวจสอบคีย์ โมเดล ปลายทาง หรือโควตาของผู้ให้บริการ", "API Key ไม่ถูกต้อง", "โควตาหมดหรือถูกจำกัดอัตราการเรียก", "ใช้โมเดลไม่ได้ โปรดตรวจสอบ ID และสิทธิ์ของบัญชี", "ข้อผิดพลาดจากเครือข่ายหรือผู้ให้บริการ โปรดลองอีกครั้ง", "เปิดใช้งานการแปลแล้ว", "หยุดการแปลชั่วคราว", "ป้อน ID โมเดลที่ผู้ให้บริการนี้รองรับ", "โมเดลอื่น (ป้อนเอง)", "ปลายทาง API ไม่ถูกต้อง", "ปลายทางที่กำหนดเองต้องใช้ HTTPS ส่วน localhost ใช้ HTTP ได้", "ไม่ได้รับสิทธิ์เข้าถึงโฮสต์", "ต้องระบุ API Key", "เลือกโมเดลหรือป้อน ID", "ป้อน ID โมเดลที่รองรับ", "ล้างแคชการแปล", "ล้างแคชแล้ว", "รับคีย์จาก {provider}", "ดูคู่มือปลายทางที่กำหนดเอง", "ตัวอย่าง: {value}"],
        es: ["Mostrar u ocultar la clave API", "Abrir documentación", "Probando la configuración actual…", "La prueba falló. Revisa la clave, el modelo, el endpoint o la cuota.", "Clave API no válida", "Cuota agotada o límite de solicitudes", "Modelo no disponible. Revisa el ID y el acceso de tu cuenta.", "Error de red o del proveedor. Inténtalo de nuevo.", "Traducción activada", "Traducción pausada", "Introduce un ID de modelo compatible con este proveedor", "Otro modelo (introducir manualmente)", "Endpoint de API no válido", "Los endpoints personalizados requieren HTTPS. Localhost puede usar HTTP.", "No se concedió permiso para acceder al servidor", "Se requiere una clave API", "Elige un modelo o introduce su ID", "Introduce un ID de modelo compatible", "Borrar caché de traducción", "Caché borrada", "Obtener una clave de {provider}", "Ver guía de endpoints personalizados", "Ejemplo: {value}"],
        fr: ["Afficher ou masquer la clé API", "Ouvrir la documentation", "Test de la configuration en cours…", "Échec du test. Vérifiez la clé, le modèle, le point de terminaison ou le quota.", "Clé API non valide", "Quota épuisé ou limite de requêtes atteinte", "Modèle indisponible. Vérifiez son ID et les droits de votre compte.", "Erreur réseau ou du fournisseur. Réessayez.", "Traduction activée", "Traduction en pause", "Saisissez un ID de modèle pris en charge par ce fournisseur", "Autre modèle (saisie manuelle)", "Point de terminaison API non valide", "Les points de terminaison personnalisés nécessitent HTTPS. Localhost peut utiliser HTTP.", "L’accès au serveur n’a pas été autorisé", "Une clé API est nécessaire", "Choisissez un modèle ou saisissez son ID", "Saisissez un ID de modèle compatible", "Vider le cache de traduction", "Cache vidé", "Obtenir une clé chez {provider}", "Voir le guide des points de terminaison", "Exemple : {value}"],
        de: ["API-Schlüssel anzeigen oder verbergen", "Projektdokumentation öffnen", "Aktuelle Konfiguration wird getestet…", "Test fehlgeschlagen. Schlüssel, Modell, Endpunkt oder Kontingent prüfen.", "Ungültiger API-Schlüssel", "Kontingent erschöpft oder Anfragen begrenzt", "Modell nicht verfügbar. ID und Kontozugriff prüfen.", "Netzwerk- oder Anbieterfehler. Bitte erneut versuchen.", "Übersetzung aktiviert", "Übersetzung pausiert", "Eine von diesem Anbieter unterstützte Modell-ID eingeben", "Anderes Modell (manuell eingeben)", "Ungültiger API-Endpunkt", "Eigene Endpunkte benötigen HTTPS. Localhost darf HTTP verwenden.", "Zugriff auf den Server wurde nicht erlaubt", "API-Schlüssel erforderlich", "Modell wählen oder ID eingeben", "Unterstützte Modell-ID eingeben", "Übersetzungscache leeren", "Cache geleert", "Schlüssel bei {provider} abrufen", "Anleitung für eigene Endpunkte", "Beispiel: {value}"],
        pt: ["Mostrar ou ocultar a chave API", "Abrir documentação", "Testando a configuração atual…", "O teste falhou. Verifique a chave, o modelo, o endpoint ou a cota.", "Chave API inválida", "Cota esgotada ou limite de solicitações", "Modelo indisponível. Verifique o ID e o acesso da sua conta.", "Erro de rede ou do provedor. Tente novamente.", "Tradução ativada", "Tradução pausada", "Digite um ID de modelo compatível com este provedor", "Outro modelo (digitar manualmente)", "Endpoint de API inválido", "Endpoints personalizados exigem HTTPS. Localhost pode usar HTTP.", "Permissão de acesso ao servidor não concedida", "É necessária uma chave API", "Escolha um modelo ou digite seu ID", "Digite um ID de modelo compatível", "Limpar cache de tradução", "Cache limpo", "Obter uma chave de {provider}", "Ver guia de endpoints personalizados", "Exemplo: {value}"],
        id: ["Tampilkan atau sembunyikan kunci API", "Buka dokumentasi proyek", "Menguji konfigurasi saat ini…", "Uji gagal. Periksa kunci, model, endpoint, atau kuota penyedia.", "Kunci API tidak valid", "Kuota habis atau batas permintaan tercapai", "Model tidak tersedia. Periksa ID dan akses akun Anda.", "Kesalahan jaringan atau penyedia. Coba lagi.", "Terjemahan diaktifkan", "Terjemahan dijeda", "Masukkan ID model yang didukung penyedia ini", "Model lain (masukkan manual)", "Endpoint API tidak valid", "Endpoint khusus memerlukan HTTPS. Localhost dapat menggunakan HTTP.", "Izin akses ke server tidak diberikan", "Kunci API diperlukan", "Pilih model atau masukkan ID-nya", "Masukkan ID model yang didukung", "Hapus cache terjemahan", "Cache dihapus", "Dapatkan kunci dari {provider}", "Lihat panduan endpoint khusus", "Contoh: {value}"],
        vi: ["Hiện hoặc ẩn khóa API", "Mở tài liệu dự án", "Đang kiểm tra cấu hình hiện tại…", "Kiểm tra thất bại. Hãy kiểm tra khóa, mô hình, điểm cuối hoặc hạn mức.", "Khóa API không hợp lệ", "Hết hạn mức hoặc bị giới hạn yêu cầu", "Mô hình không khả dụng. Kiểm tra ID và quyền truy cập của tài khoản.", "Lỗi mạng hoặc nhà cung cấp. Vui lòng thử lại.", "Đã bật dịch", "Đã tạm dừng dịch", "Nhập ID mô hình được nhà cung cấp này hỗ trợ", "Mô hình khác (nhập thủ công)", "Điểm cuối API không hợp lệ", "Điểm cuối tùy chỉnh phải dùng HTTPS. Localhost có thể dùng HTTP.", "Chưa được cấp quyền truy cập máy chủ", "Cần có khóa API", "Chọn mô hình hoặc nhập ID", "Nhập ID mô hình được hỗ trợ", "Xóa bộ nhớ đệm dịch", "Đã xóa bộ nhớ đệm", "Lấy khóa từ {provider}", "Xem hướng dẫn điểm cuối tùy chỉnh", "Ví dụ: {value}"],
        ru: ["Показать или скрыть ключ API", "Открыть документацию", "Проверка текущих настроек…", "Проверка не удалась. Проверьте ключ, модель, адрес API или квоту.", "Недействительный ключ API", "Квота исчерпана или превышен лимит запросов", "Модель недоступна. Проверьте ID и права вашей учетной записи.", "Ошибка сети или провайдера. Попробуйте снова.", "Перевод включен", "Перевод приостановлен", "Введите ID модели, поддерживаемой этим провайдером", "Другая модель (ввести вручную)", "Неверный адрес API", "Для собственного адреса API требуется HTTPS. Localhost может использовать HTTP.", "Доступ к серверу не разрешен", "Требуется ключ API", "Выберите модель или введите ее ID", "Введите ID поддерживаемой модели", "Очистить кэш переводов", "Кэш очищен", "Получить ключ у {provider}", "Руководство по настройке адреса API", "Пример: {value}"],
        ar: ["إظهار أو إخفاء مفتاح API", "فتح وثائق المشروع", "جارٍ اختبار الإعدادات الحالية…", "فشل الاختبار. تحقق من المفتاح والنموذج ونقطة النهاية أو حصة الاستخدام.", "مفتاح API غير صالح", "نفدت الحصة أو تم بلوغ حد الطلبات", "النموذج غير متاح. تحقق من المعرّف وصلاحيات حسابك.", "خطأ في الشبكة أو لدى المزوّد. حاول مرة أخرى.", "تم تفعيل الترجمة", "تم إيقاف الترجمة مؤقتًا", "أدخل معرّف نموذج يدعمه هذا المزوّد", "نموذج آخر (إدخال يدوي)", "نقطة نهاية API غير صالحة", "تتطلب نقاط النهاية المخصصة HTTPS. يمكن استخدام HTTP مع localhost.", "لم يتم منح إذن الوصول إلى الخادم", "مفتاح API مطلوب", "اختر نموذجًا أو أدخل معرّفه", "أدخل معرّف نموذج مدعوم", "مسح ذاكرة الترجمة المؤقتة", "تم مسح الذاكرة المؤقتة", "الحصول على مفتاح من {provider}", "عرض دليل نقطة النهاية المخصصة", "مثال: {value}"],
        hi: ["API कुंजी दिखाएँ या छिपाएँ", "प्रोजेक्ट के दस्तावेज़ खोलें", "वर्तमान सेटिंग की जाँच हो रही है…", "जाँच विफल रही। कुंजी, मॉडल, API पता या उपयोग सीमा जाँचें।", "API कुंजी अमान्य है", "कोटा समाप्त या अनुरोध सीमा पूरी हो गई", "मॉडल उपलब्ध नहीं है। ID और खाते की पहुँच जाँचें।", "नेटवर्क या प्रदाता की त्रुटि। दोबारा कोशिश करें।", "अनुवाद चालू है", "अनुवाद रोका गया है", "इस प्रदाता द्वारा समर्थित मॉडल ID दर्ज करें", "अन्य मॉडल (स्वयं दर्ज करें)", "API पता अमान्य है", "कस्टम API के लिए HTTPS आवश्यक है। localhost पर HTTP चल सकता है।", "सर्वर तक पहुँच की अनुमति नहीं मिली", "API कुंजी आवश्यक है", "मॉडल चुनें या उसकी ID दर्ज करें", "समर्थित मॉडल ID दर्ज करें", "अनुवाद कैश साफ़ करें", "कैश साफ़ कर दिया गया", "{provider} से कुंजी प्राप्त करें", "कस्टम API की मार्गदर्शिका देखें", "उदाहरण: {value}"]
    };
    Object.entries(AUXILIARY_TEXT).forEach(([code, values]) => {
        const pack = UI_TEXT[code];
        AUXILIARY_TEXT_KEYS.forEach((key, index) => { pack[key] = values[index]; });
        pack.apiUrlPlaceholder = pack.examplePlaceholder.replace("{value}", "https://openrouter.ai/api/v1/chat/completions");
        pack.customModelPlaceholder = pack.examplePlaceholder.replace("{value}", "openai/gpt-6-luna");
    });

    const popupReviewText = text;
    Object.entries(popupReviewText).forEach(([code, pack]) => Object.assign(UI_TEXT[code], pack));
    // The compact layout has no numbered setup steps, including its accessible labels.
    Object.values(UI_TEXT).forEach(pack => { pack.modelTitle = pack.modelTitle.replace(/^\d+\.\s*/, ""); });

    root.POPUP_REVIEW_TEXT = UI_TEXT;
    if (typeof module !== "undefined") root.POPUP_SETTINGS = {SETTINGS_TEXT_KEYS, SETTINGS_TEXT};
    if (typeof module !== "undefined" && module.exports) module.exports = UI_TEXT;
})(globalThis);
