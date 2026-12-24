<?php
header('Content-Type: application/json; charset=utf-8');
$dir = __DIR__ . '/ucapan';
$file = $dir . '/ucapan.json';
if (!is_dir($dir)) mkdir($dir, 0755, true);
if (!file_exists($file)) file_put_contents($file, '[]');
if ($_SERVER['REQUEST_METHOD'] === 'GET') {
    echo file_get_contents($file);
    exit;
}
if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $data = json_decode(file_get_contents('php://input'), true);
    $nama = trim($data['nama'] ?? '');
    $alamat = trim($data['alamat'] ?? '');
    $ucapan = trim($data['ucapan'] ?? '');
    if ($nama === '' || $ucapan === '') { http_response_code(400); echo json_encode(['error'=>'Nama dan ucapan wajib diisi']); exit; }
    $fp = fopen($file, 'c+');
    flock($fp, LOCK_EX);
    $list = json_decode(stream_get_contents($fp), true);
    if (!is_array($list)) $list = [];
    $cut = function($s, $len) {
        return function_exists('mb_substr') ? mb_substr($s, 0, $len, 'UTF-8') : substr($s, 0, $len);
    };
    array_unshift($list, ['nama'=>$cut($nama,80),'alamat'=>$cut($alamat,80),'ucapan'=>$cut($ucapan,500),'waktu'=>date('c')]);
    ftruncate($fp, 0); rewind($fp);
    fwrite($fp, json_encode($list, JSON_UNESCAPED_UNICODE | JSON_PRETTY_PRINT));
    flock($fp, LOCK_UN); fclose($fp);
    echo json_encode(['ok'=>true]);
    exit;
}
http_response_code(405);
