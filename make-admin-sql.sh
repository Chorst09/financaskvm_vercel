#!/bin/bash

echo "🔐 Atualizando Chorst para Admin via SQL..."

ssh root@72.60.195.200 << 'EOF'
PGPASSWORD="00Wab7mYk062ICGz0GFVKRD5D0sBj6vHiN41HGq5z6ONlEnlLVbI47lTpAwZKVt7" psql -h 10.0.1.7 -U postgres -d postgres -c "UPDATE public.user SET role = 'admin' WHERE email = 'chorst@gmail.com';"

echo "✅ Usuário atualizado!"

PGPASSWORD="00Wab7mYk062ICGz0GFVKRD5D0sBj6vHiN41HGq5z6ONlEnlLVbI47lTpAwZKVt7" psql -h 10.0.1.7 -U postgres -d postgres -c "SELECT id, email, name, role FROM public.user WHERE email = 'chorst@gmail.com';"
EOF

echo "✅ Concluído!"
