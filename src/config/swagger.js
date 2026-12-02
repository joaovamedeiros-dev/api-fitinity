module.exports = {
  openapi: '3.0.0',
  info: {
    title: 'API Fitinity Community',
    version: '1.0.0',
    description: 'Back-end da rede social fitness Fitinity Community.'
  },
  servers: [
    { url: 'http://localhost:3000' }
  ],
  components: {
    securitySchemes: {
      bearerAuth: {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'JWT'
      }
    }
  },
  paths: {
    '/api/auth/register': {
      post: {
        tags: ['Auth'],
        summary: 'Cadastrar usuário',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['name', 'email', 'password'],
                properties: {
                  name: { type: 'string', example: 'João Vítor' },
                  email: { type: 'string', example: 'joao@email.com' },
                  password: { type: 'string', example: '123456' }
                }
              }
            }
          }
        },
        responses: {
          201: { description: 'Criado' },
          400: { description: 'Campos inválidos' },
          409: { description: 'E-mail já existe' }
        }
      }
    },
    '/api/auth/login': {
      post: {
        tags: ['Auth'],
        summary: 'Login',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['email', 'password'],
                properties: {
                  email: { type: 'string', example: 'joao@email.com' },
                  password: { type: 'string', example: '123456' }
                }
              }
            }
          }
        },
        responses: {
          200: { description: 'OK' },
          401: { description: 'Credenciais inválidas' }
        }
      }
    },
    '/api/users/me': {
      get: {
        tags: ['Usuários'],
        summary: 'Meu perfil',
        security: [{ bearerAuth: [] }],
        responses: {
          200: { description: 'OK' },
          401: { description: 'Sem token' }
        }
      },
      patch: {
        tags: ['Usuários'],
        summary: 'Atualizar perfil',
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  name: { type: 'string', example: 'João Vítor' },
                  email: { type: 'string', example: 'joao.novo@email.com' }
                }
              }
            }
          }
        },
        responses: {
          200: { description: 'Atualizado' }
        }
      }
    },
    '/api/users/me/avatar': {
      post: {
        tags: ['Usuários'],
        summary: 'Enviar avatar',
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            'multipart/form-data': {
              schema: {
                type: 'object',
                properties: {
                  avatar: { type: 'string', format: 'binary' }
                }
              }
            }
          }
        },
        responses: {
          200: { description: 'Enviado' },
          400: { description: 'Arquivo inválido' }
        }
      },
      delete: {
        tags: ['Usuários'],
        summary: 'Remover avatar',
        security: [{ bearerAuth: [] }],
        responses: {
          200: { description: 'Removido' }
        }
      }
    },
    '/api/posts': {
      post: {
        tags: ['Posts'],
        summary: 'Criar post',
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            'multipart/form-data': {
              schema: {
                type: 'object',
                required: ['content'],
                properties: {
                  content: { type: 'string', example: 'Treino de perna pago hoje!' },
                  image: { type: 'string', format: 'binary' }
                }
              }
            }
          }
        },
        responses: {
          201: { description: 'Post criado' }
        }
      },
      get: {
        tags: ['Posts'],
        summary: 'Listar posts',
        security: [{ bearerAuth: [] }],
        responses: {
          200: { description: 'OK' }
        }
      }
    },
    '/api/posts/{id}': {
      get: {
        tags: ['Posts'],
        summary: 'Buscar post por ID',
        security: [{ bearerAuth: [] }],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'integer' } }],
        responses: {
          200: { description: 'OK' },
          404: { description: 'Não encontrado' }
        }
      },
      patch: {
        tags: ['Posts'],
        summary: 'Editar post',
        security: [{ bearerAuth: [] }],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'integer' } }],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['content'],
                properties: {
                  content: { type: 'string', example: 'Texto editado' }
                }
              }
            }
          }
        },
        responses: {
          200: { description: 'Editado' },
          403: { description: 'Proibido' }
        }
      },
      delete: {
        tags: ['Posts'],
        summary: 'Apagar post',
        security: [{ bearerAuth: [] }],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'integer' } }],
        responses: {
          200: { description: 'Apagado' },
          403: { description: 'Proibido' }
        }
      }
    },
    '/api/posts/{id}/likes': {
      post: {
        tags: ['Interações'],
        summary: 'Curtir post',
        security: [{ bearerAuth: [] }],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'integer' } }],
        responses: {
          201: { description: 'Curtido' }
        }
      },
      delete: {
        tags: ['Interações'],
        summary: 'Descurtir post',
        security: [{ bearerAuth: [] }],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'integer' } }],
        responses: {
          200: { description: 'Curtida removida' }
        }
      }
    },
    '/api/posts/{id}/comments': {
      post: {
        tags: ['Interações'],
        summary: 'Comentar no post',
        security: [{ bearerAuth: [] }],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'integer' } }],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['content'],
                properties: {
                  content: { type: 'string', example: 'Boa! Continua assim.' }
                }
              }
            }
          }
        },
        responses: {
          201: { description: 'Comentário criado' }
        }
      },
      get: {
        tags: ['Interações'],
        summary: 'Listar comentários do post',
        security: [{ bearerAuth: [] }],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'integer' } }],
        responses: {
          200: { description: 'OK' }
        }
      }
    },
    '/api/comments/{commentId}': {
      patch: {
        tags: ['Interações'],
        summary: 'Editar comentário',
        security: [{ bearerAuth: [] }],
        parameters: [{ name: 'commentId', in: 'path', required: true, schema: { type: 'integer' } }],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['content'],
                properties: {
                  content: { type: 'string', example: 'Comentário alterado' }
                }
              }
            }
          }
        },
        responses: {
          200: { description: 'Editado' },
          403: { description: 'Proibido' }
        }
      },
      delete: {
        tags: ['Interações'],
        summary: 'Apagar comentário',
        security: [{ bearerAuth: [] }],
        parameters: [{ name: 'commentId', in: 'path', required: true, schema: { type: 'integer' } }],
        responses: {
          200: { description: 'Apagado' },
          403: { description: 'Proibido' }
        }
      }
    }
  }
};