<?php
/**
 * お問い合わせフォームの設定ファイル（見本）
 *
 * 使い方：このファイルを「config.php」という名前でコピーし、下の値を書き換えてください。
 * config.php は Git に入れません（.gitignore 済み）。パスワード等もここには書かないでください。
 */
return [
    // 問い合わせの届け先。テスト中は制作者のアドレス、公開前に山﨑先生のアドレスへ切り替える
    'to'   => 'your-address@example.com',

    // 送信元（差出人）。必ずこのサイトのドメインのアドレスにする（例：info@yamasaki-law.jp）
    // ※別ドメインにすると迷惑メール扱いになりやすい
    'from' => 'info@yamasaki-law.jp',

    // 差出人の表示名
    'from_name' => '山﨑国際法律事務所',

    // 問い合わせた方への自動返信（true = 送る / false = 送らない）
    'autoreply' => true,

    // 件名の先頭につける文字（テスト中は【テスト】など）
    'subject_prefix' => '',
];
