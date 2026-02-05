#!/bin/bash

echo "🔍 Verificando roles de admin no banco de dados..."

ssh root@72.60.195.200 << 'EOF'
PGPASSWORD="00Wab7mYk062ICGz0GFVKRD5D0sBj6vHiN41HGq5z6ONlEnlLVbI47lTpAwZKVt7" psql -h 10.0.1.7 -U postgres -d postgres -c "
SELECT id, email, name, role, status FROM public.users WHERE email IN ('chorstconsult@gmail.com', 'admin@financaskvm.com') ORDER BY email;
"
EOF

echo ""
echo "📋 Todos os usuários com role 'admin':"

ssh root@72.60.195.200 << 'EOF'
PGPASSWORD="00Wab7mYk062ICGz0GFVKRD5D0sBj6vHiN41HGq5z6ONlEnlLVbI47lTpAwZKVt7" psql -h 10.0.1.7 -U postgres -d postgres -c "
SELECT id, email, name, role, status FROM public.users WHERE role = 'admin' ORDER BY email;
"
EOF
