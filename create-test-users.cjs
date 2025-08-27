#!/usr/bin/env node

/**
 * Script para criar usuários de teste no Supabase Auth
 * Uso: node create-test-users.cjs
 */

const { createClient } = require('@supabase/supabase-js');
require('dotenv').config({ path: '.env.local' });

// Configuração do Supabase
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !supabaseServiceKey) {
  console.error('❌ Erro: Variáveis de ambiente NEXT_PUBLIC_SUPABASE_URL e SUPABASE_SERVICE_ROLE_KEY são obrigatórias');
  process.exit(1);
}

// Criar cliente Supabase com service role (para criar usuários)
const supabase = createClient(supabaseUrl, supabaseServiceKey, {
  auth: {
    autoRefreshToken: false,
    persistSession: false
  }
});

// Usuários de teste
const testUsers = [
  {
    id: '550e8400-e29b-41d4-a716-446655440010',
    email: 'admin@drrafaelbraz.com',
    password: '123456',
    user_metadata: {
      full_name: 'Dr. Rafael Braz'
    },
    email_confirm: true
  },
  {
    id: '550e8400-e29b-41d4-a716-446655440011', 
    email: 'secretaria@drrafaelbraz.com',
    password: '123456',
    user_metadata: {
      full_name: 'Maria Silva'
    },
    email_confirm: true
  },
  {
    id: '550e8400-e29b-41d4-a716-446655440012',
    email: 'medico@saolucas.com', 
    password: '123456',
    user_metadata: {
      full_name: 'Dr. João Santos'
    },
    email_confirm: true
  },
  {
    id: '550e8400-e29b-41d4-a716-446655440013',
    email: 'dra.maria@consultorio.com',
    password: '123456', 
    user_metadata: {
      full_name: 'Dra. Maria Costa'
    },
    email_confirm: true
  }
];

async function createTestUsers() {
  try {
    console.log('🚀 Iniciando criação de usuários de teste...');
    console.log(`👥 Serão criados ${testUsers.length} usuários`);
    
    let successCount = 0;
    let errorCount = 0;
    
    for (const userData of testUsers) {
      try {
        console.log(`📝 Criando usuário: ${userData.email}...`);
        
        const { data, error } = await supabase.auth.admin.createUser({
          email: userData.email,
          password: userData.password,
          user_metadata: userData.user_metadata,
          email_confirm: userData.email_confirm
        });
        
        if (error) {
          if (error.message.includes('already registered') || error.message.includes('already exists')) {
            console.log(`ℹ️  Usuário ${userData.email} já existe - pulando`);
          } else {
            console.error(`❌ Erro ao criar ${userData.email}:`, error.message);
            errorCount++;
          }
        } else {
          console.log(`✅ Usuário criado com sucesso: ${userData.email}`);
          successCount++;
        }
        
        // Pequena pausa entre criações
        await new Promise(resolve => setTimeout(resolve, 500));
        
      } catch (err) {
        console.error(`❌ Erro inesperado ao criar ${userData.email}:`, err.message);
        errorCount++;
      }
    }
    
    console.log('\\n🎉 Criação de usuários concluída!');
    console.log(`✅ Usuários criados com sucesso: ${successCount}`);
    console.log(`❌ Erros encontrados: ${errorCount}`);
    
    // Listar todos os usuários para verificação
    console.log('\\n🔍 Verificando usuários criados...');
    await listUsers();
    
  } catch (error) {
    console.error('❌ Erro geral:', error.message);
    process.exit(1);
  }
}

async function listUsers() {
  try {
    const { data: users, error } = await supabase.auth.admin.listUsers();
    
    if (error) {
      console.warn('⚠️  Não foi possível listar usuários:', error.message);
      return;
    }
    
    console.log(`📋 Total de usuários no sistema: ${users.users?.length || 0}`);
    
    if (users.users && users.users.length > 0) {
      console.log('\\n👤 Usuários encontrados:');
      users.users.forEach(user => {
        const name = user.user_metadata?.full_name || 'N/A';
        const confirmed = user.email_confirmed_at ? '✅' : '⏳';
        console.log(`   ${confirmed} ${user.email} (${name})`);
      });
    }
    
  } catch (error) {
    console.warn('⚠️  Erro ao listar usuários:', error.message);
  }
}

// Executar script
if (require.main === module) {
  createTestUsers()
    .then(() => {
      console.log('\\n🎯 Script executado com sucesso!');
      console.log('📋 Próximos passos:');
      console.log('   1. Execute o script SQL no Supabase Dashboard');
      console.log('   2. Execute npm run dev para testar a aplicação');  
      console.log('   3. Faça login com: admin@drrafaelbraz.com / 123456');
      process.exit(0);
    })
    .catch(error => {
      console.error('\\n💥 Falha na execução:', error.message);
      process.exit(1);
    });
}

module.exports = { createTestUsers };
