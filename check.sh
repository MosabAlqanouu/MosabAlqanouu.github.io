#!/usr/bin/env bash
echo "--- default:"; php -r 'var_dump(function_exists("proc_open"));'
echo "--- with -d:"; php -d disable_functions= -r 'var_dump(function_exists("proc_open"));'
echo "--- ini:"; php -i | grep -iE "^disable_functions|Loaded Configuration|Scan this dir" 
echo "--- exts:"; php -m | grep -iE "sqlite|intl|zip|mbstring|gd|fileinfo|curl|xml" | tr '\n' ' '; echo
echo "--- composer file:"; head -c 200 /usr/local/bin/composer | head -3; file /usr/local/bin/composer 2>/dev/null
ls /opt/alt/ 2>/dev/null | tr '\n' ' '
