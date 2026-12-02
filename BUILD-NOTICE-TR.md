An Old Longing 2014 - Derleme notu

Bu pakette `npm run build` yerel ortamda başarıyla çalıştırılmıştır.

`npm warn Unknown env config "cache-dir"` uyarısı proje kaynak kodundaki bir derleme hatası değildir. npm ortam değişkeni olarak `cache-dir` adlı desteklenmeyen bir ayar alıyor. Vercel/dağıtım panelinde Environment Variables bölümünde `NPM_CONFIG_CACHE_DIR`, `npm_config_cache_dir` veya `npm_config_cache-dir` adlı değişken varsa kaldırın; npm'in desteklediği `NPM_CONFIG_CACHE` değişkenini kullanın. Bu uyarı tek başına build'i durdurmaz.

Vercel ayarları:
- Root Directory: release klasörünün içeriğinin bulunduğu proje kökü
- Build Command: npm run build
- Output Directory: dist
- Install Command: npm install (veya varsayılan)
