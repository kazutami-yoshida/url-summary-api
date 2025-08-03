// HTMLの部品（要素）を取得して、変数に入れておく
const urlInput = document.getElementById('url-input');
const submitButton = document.getElementById('submit-button');
const summaryOutput = document.getElementById('summary-output');

// 「要約する」ボタンがクリックされた時の処理を登録する
submitButton.addEventListener('click', async () => {
    // 入力欄からURLを取得
    const urlToSummarize = urlInput.value;

    // URLが空っぽの場合は、処理を中断
    if (!urlToSummarize) {
        alert('URLを入力してください。');
        return;
    }

    // 処理中のメッセージを表示
    summaryOutput.innerText = '要約を生成中です...';

    try {
        // 自分のAPIサーバーにリクエストを送る
        const response = await fetch(`/summary?url=${encodeURIComponent(urlToSummarize)}`);

        // サーバーから返ってきたデータをJSON形式に変換
        const data = await response.json();

        // もし、サーバー側でエラーが発生していたら
        if (data.error) {
            throw new Error(data.error);
        }

        // 成功したら、要約結果を表示
        summaryOutput.innerText = data.summary;

    } catch (error) {
        // 何か問題が起きたら、エラーメッセージを表示
        console.error('エラーが発生しました:', error);
        summaryOutput.innerText = `エラーが発生しました: ${error.message}`;
    }
});