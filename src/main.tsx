import { useState, useRef, useEffect } from 'react';
import styled from 'styled-components';
import { useNavigate } from 'react-router-dom';
import { Message, Character } from '../types';
import * as api from '../services/api'; // 导入所有API函数

// 创建主页面组件
const HomePage = () => {
  const navigate = useNavigate();
  // 移除预设角色，使用空数组
  const [characters, setCharacters] = useState<Character[]>([]);
  const [selectedCharacter, setSelectedCharacter] = useState<Character | null>(null);
  const [isCallModalOpen, setIsCallModalOpen] = useState(false);
  const [isAddCharacterModalOpen, setIsAddCharacterModalOpen] = useState(false);
  const [isManageCharacterModalOpen, setIsManageCharacterModalOpen] = useState(false);
  const [editingCharacter, setEditingCharacter] = useState<Character | null>(null);
  const [newCharacter, setNewCharacter] = useState<Omit<Character, 'id'>>({
    name: '',
    avatar: '👤',
    voice: 'custom',
    description: ''
  });
  const [characterImagePreview, setCharacterImagePreview] = useState<string>('');
  const [isTrainingCharacter, setIsTrainingCharacter] = useState(false);
  
  const fileInputRef = useRef<HTMLInputElement>(null);
  const characterImageInputRef = useRef<HTMLInputElement>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const [messages, setMessages] = useState<Message[]>([
    { id: 1, content: '你好！我是你的AI伙伴，今天想聊些什么呢？', isAi: true },
  ]);
  const [inputValue, setInputValue] = useState('');
  const [isRecording, setIsRecording] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);

  // 组件加载时获取角色列表
  useEffect(() => {
    const fetchCharacters = async () => {
      try {
        const fetchedCharacters = await api.getCharacters();
        setCharacters(fetchedCharacters);
      } catch (error) {
        console.error("获取角色列表失败:", error);
        // 可以在这里向用户显示一个错误消息
      }
    };
    fetchCharacters();
  }, []);

  // 自动滚动到底部
  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  // 发送消息
  const handleSendMessage = async () => {
    if (!inputValue.trim() && !selectedFile) return;

    const userMessageContent = inputValue;
    const userFile = selectedFile;

    // 添加用户消息
    const newUserMessage: Message = {
      id: Date.now(),
      content: userMessageContent,
      isAi: false,
      file: userFile,
    };

    setMessages(prev => [...prev, newUserMessage]);
    setInputValue('');
    setSelectedFile(null);

    // 调用API获取AI回复
    try {
      const formData = new FormData();
      formData.append('message', userMessageContent);
      if (selectedCharacter) {
        formData.append('characterId', selectedCharacter.id);
      }
      if (userFile) {
        formData.append('file', userFile);
      }

      const aiResponse = await api.postChatMessage(formData);
      
      // 添加AI回复到消息列表
      setMessages(prev => [...prev, aiResponse]);

    } catch (error) {
      console.error("发送消息失败:", error);
      const errorResponse: Message = {
        id: Date.now(),
        content: "抱歉，我现在无法回复，请稍后再试。",
        isAi: true,
      };
      setMessages(prev => [...prev, errorResponse]);
    }
  };
  
  // 处理文件选择
  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      setSelectedFile(e.target.files[0]);
    }
  };
  
  // 触发文件选择对话框
  const triggerFileInput = () => {
    fileInputRef.current?.click();
  };

  // 模拟AI回复逻辑 (这个函数现在可以被移除，或作为备用)
  const getAIResponse = (userInput: string) => {
    if (userInput.includes('你好') || userInput.includes('嗨') || userInput.includes('hi')) {
      return '你好呀！今天过得怎么样？';
    }
    if (userInput.includes('绘本') || userInput.includes('故事')) {
      return '你想看绘本吗？你可以点击右上角的"绘本分析"按钮上传绘本，我可以给你讲解哦！';
    }
    if (userInput.includes('药') || userInput.includes('吃药') || userInput.includes('生病')) {
      return '需要查看吃药提醒吗？可以点击右上角的"吃药提醒"按钮查看详情。';
    }
    return '我明白了。还有什么我可以帮你的吗？';
  };

  // 处理按键事件
  const handleKeyPress = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      handleSendMessage();
    }
  };

  // 处理语音输入
  const toggleRecording = () => {
    setIsRecording(!isRecording);
    if (!isRecording) {
      // 模拟语音识别
      setTimeout(() => {
        setInputValue('我想听一个故事');
        setIsRecording(false);
      }, 2000);
    }
  };
  
  // 打开打电话模态框
  const openCallModal = () => {
    setIsCallModalOpen(true);
  };
  
  // 关闭打电话模态框
  const closeCallModal = () => {
    setIsCallModalOpen(false);
  };
  
  // 打开角色管理模态框
  const openManageCharacterModal = () => {
    setIsManageCharacterModalOpen(true);
  };
  
  // 关闭角色管理模态框
  const closeManageCharacterModal = () => {
    setIsManageCharacterModalOpen(false);
    setEditingCharacter(null);
  };
  
  // 处理角色图片选择
  const handleCharacterImageSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      const file = e.target.files[0];
      
      // 创建预览URL
      const previewUrl = URL.createObjectURL(file);
      console.log("创建图片预览URL:", previewUrl);
      setCharacterImagePreview(previewUrl);
    }
  };
  
  // 触发角色图片选择对话框
  const triggerCharacterImageInput = () => {
    characterImageInputRef.current?.click();
  };
  
  // 编辑角色
  const startEditCharacter = (character: Character) => {
    setEditingCharacter(character);
    setNewCharacter({
      name: character.name,
      avatar: character.avatar,
      voice: character.voice,
      description: character.description
    });
    
    // 如果有头像图片，设置预览
    if (character.avatarImage) {
      setCharacterImagePreview(character.avatarImage);
    }
    
    setIsAddCharacterModalOpen(true);
    setIsManageCharacterModalOpen(false);
  };
  
  // 删除角色
  const deleteCharacter = async (id: string) => {
    try {
      await api.deleteCharacter(id);
      setCharacters(characters.filter(character => character.id !== id));
      
      // 如果删除的是当前选中的角色，重置选中状态
      if (selectedCharacter && selectedCharacter.id === id) {
        setSelectedCharacter(null);
      }
      
      // 添加一条系统消息，表示角色已删除
      const systemMessage: Message = {
        id: Date.now(),
        content: `角色已成功删除！`,
        isAi: true
      };
      
      setMessages(prev => [...prev, systemMessage]);

    } catch (error) {
      console.error(`删除角色 ${id} 失败:`, error);
      // 可以选择性地通知用户
    }
  };
  
  // 添加/更新角色
  const addNewCharacter = async () => {
    if (!newCharacter.name.trim()) return;
    
    setIsTrainingCharacter(true);
    
    try {
      const formData = new FormData();
      formData.append('name', newCharacter.name);
      formData.append('avatar', newCharacter.avatar);
      formData.append('voice', newCharacter.voice);
      formData.append('description', newCharacter.description);

      const imageFile = characterImageInputRef.current?.files?.[0];
      if (imageFile) {
        formData.append('avatarImageFile', imageFile);
      }

      let savedCharacter: Character;

      if (editingCharacter) {
        // 更新现有角色
        savedCharacter = await api.updateCharacter(editingCharacter.id, formData);
        setCharacters(characters.map(char => 
          char.id === editingCharacter.id ? savedCharacter : char
        ));
      } else {
        // 添加新角色
        savedCharacter = await api.createCharacter(formData);
        setCharacters([...characters, savedCharacter]);
      }
      
      // 添加一条系统消息
      const systemMessage: Message = {
        id: Date.now(),
        content: editingCharacter 
          ? `角色"${savedCharacter.name}"已更新成功！` 
          : `新角色"${savedCharacter.name}"已添加成功！现在你可以在打电话功能中选择这个角色了。`,
        isAi: true
      };
      
      setMessages(prev => [...prev, systemMessage]);

    } catch (error) {
      console.error("保存角色失败:", error);
    } finally {
      setIsTrainingCharacter(false);
      closeAddCharacterModal();
      setEditingCharacter(null);
    }
  };
  
  // 重置表单
  const resetCharacterForm = () => {
    setNewCharacter({
      name: '',
      avatar: '👤',
      voice: 'custom',
      description: ''
    });
    
    // 清除图片预览
    setCharacterImagePreview('');
  };
  
  // 关闭添加角色模态框
  const closeAddCharacterModal = () => {
    setIsAddCharacterModalOpen(false);
    resetCharacterForm();
  };
  
  // 处理新角色表单变化
  const handleNewCharacterChange = (field: keyof Omit<Character, 'id'>, value: string) => {
    setNewCharacter({
      ...newCharacter,
      [field]: value
    });
  };
  
  // 选择角色打电话
  const startCallWithCharacter = (character: Character) => {
    // 添加一条系统消息，表示开始与特定角色通话
    const callMessage: Message = {
      id: Date.now(),
      content: `正在与${character.name}通话...`,
      isAi: true,
      character: character
    };
    
    setMessages(prev => [...prev, callMessage]);
    setSelectedCharacter(character);
    closeCallModal();
    
    // 模拟角色回复
    setTimeout(() => {
      const characterResponse: Message = {
        id: Date.now(),
        content: getCharacterResponse(character),
        isAi: true,
        character: character
      };
      setMessages(prev => [...prev, characterResponse]);
    }, 1000);
  };
  
  // 获取角色回复
  const getCharacterResponse = (character: Character) => {
    // 由于没有预设角色，所以这里使用通用回复
    return `你好！我是${character.name}，很高兴和你聊天！`;
  };

  return (
    <AppContainer>
      <MainContent>
        <LeftSection>
          <ChatContainer>
            <ChatHeader>
              <h2>AI小伙伴</h2>
            </ChatHeader>
            <MessagesContainer>
              {messages.map(message => (
                <MessageBubble key={message.id} isAi={message.isAi}>
                  {message.isAi ? (
                    message.character ? (
                      <CharacterAvatar image={message.character.avatarImage}>
                        {!message.character.avatarImage && message.character.avatar}
                        {message.character.avatarImage && <span style={{ display: 'none' }}></span>}
                      </CharacterAvatar>
                    ) : (
                      <AiAvatar>AI</AiAvatar>
                    )
                  ) : (
                    <UserAvatar>我</UserAvatar>
                  )}
                  <MessageContent isAi={message.isAi} isCharacter={!!message.character}>
                    {message.character && (
                      <CharacterName>{message.character.name}</CharacterName>
                    )}
                    {message.file && (
                      <FilePreview>
                        <FileIcon>📄</FileIcon>
                        <FileInfo>
                          <FileName>{message.file.name}</FileName>
                          <FileSize>{(message.file.size / 1024).toFixed(2)} KB</FileSize>
                        </FileInfo>
                      </FilePreview>
                    )}
                    {message.content}
                  </MessageContent>
                </MessageBubble>
              ))}
              <div ref={messagesEndRef} />
            </MessagesContainer>
            <ChatInputArea>
              <input 
                type="file" 
                ref={fileInputRef} 
                style={{ display: 'none' }} 
                onChange={handleFileSelect} 
              />
              <ChatInput
                type="text"
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                placeholder="输入消息..."
                onKeyPress={handleKeyPress}
              />
              <ActionButtonsGroup>
                <CallButton onClick={openCallModal}>
                  {selectedCharacter ? `与${selectedCharacter.name}通话` : '打电话'}
                </CallButton>
                <FileButton onClick={triggerFileInput} active={!!selectedFile}>
                  {selectedFile ? '已选择文件' : '选择文件'}
                </FileButton>
                <VoiceButton 
                  onClick={toggleRecording}
                  isRecording={isRecording}
                >
                  {isRecording ? '录音中...' : '语音输入'}
                </VoiceButton>
                <SendButton onClick={handleSendMessage}>发送</SendButton>
              </ActionButtonsGroup>
            </ChatInputArea>
            
            {/* 打电话模态框 */}
            {isCallModalOpen && (
              <Modal onClose={closeCallModal}>
                <ModalHeader>
                  <h3>选择角色打电话</h3>
                </ModalHeader>
                <ModalContent>
                  <CharacterList>
                    {characters.map(character => (
                      <CharacterCard 
                        key={character.id} 
                        onClick={() => startCallWithCharacter(character)}
                        isSelected={selectedCharacter?.id === character.id}
                      >
                        <CharacterCardAvatar image={character.avatarImage}>
                          {!character.avatarImage && character.avatar}
                          {character.avatarImage && <span style={{ display: 'none' }}></span>}
                        </CharacterCardAvatar>
                        <CharacterCardName>{character.name}</CharacterCardName>
                        <CharacterCardDesc>{character.description}</CharacterCardDesc>
                      </CharacterCard>
                    ))}
                  </CharacterList>
                </ModalContent>
              </Modal>
            )}
          </ChatContainer>
        </LeftSection>
        
        <RightSection>
          <FunctionCard>
            <FunctionButton onClick={() => navigate('/picture-book')}>
              <FunctionIcon>📚</FunctionIcon>
              <span>绘本分析</span>
            </FunctionButton>
            <FunctionButton onClick={() => navigate('/health')}>
              <FunctionIcon>⏰</FunctionIcon>
              <span>健康提醒</span>
            </FunctionButton>
            <FunctionButton onClick={openManageCharacterModal}>
              <FunctionIcon>👤</FunctionIcon>
              <span>角色管理</span>
            </FunctionButton>
            <FunctionButton onClick={() => {
              setIsAddCharacterModalOpen(true);
            }}>
              <FunctionIcon>➕</FunctionIcon>
              <span>添加角色</span>
            </FunctionButton>
          </FunctionCard>
          
          <CharactersCard>
            <h3>我的角色</h3>
            {characters.length > 0 ? (
              <CharacterGrid>
                {characters.map(character => (
                  <CharacterGridItem 
                    key={character.id}
                    onClick={() => startCallWithCharacter(character)}
                  >
                    <CharacterGridAvatar image={character.avatarImage}>
                      {!character.avatarImage && character.avatar}
                    </CharacterGridAvatar>
                    <CharacterGridName>{character.name}</CharacterGridName>
                  </CharacterGridItem>
                ))}
              </CharacterGrid>
            ) : (
              <div style={{ textAlign: 'center', padding: '32px 16px', color: '#888' }}>
                <p>还没有添加任何角色</p>
                <button 
                  style={{
                    width: '100%',
                    padding: '12px',
                    backgroundColor: 'var(--primary-color)',
                    color: 'white',
                    border: 'none',
                    borderRadius: '8px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '8px',
                    cursor: 'pointer',
                    fontWeight: '500',
                    marginTop: '16px'
                  }}
                  onClick={() => {
                    setIsAddCharacterModalOpen(true);
                  }}
                >
                  <span style={{ fontSize: '20px', fontWeight: 'bold' }}>+</span>
                  添加新角色
                </button>
              </div>
            )}
          </CharactersCard>
          
          <WelcomeCard>
            <h2>温暖的家庭陪伴</h2>
            <p>无论您是孩子还是长辈，我都会一直在这里陪伴您。我可以用您熟悉的亲人声音讲故事、聊天、关心您的健康，让爱的距离不再遥远。添加亲人的声音，让思念化作每日的温暖问候。</p>
            <WelcomeImage src="https://img.freepik.com/free-photo/happy-family-medium-shot_23-2149024124.jpg" alt="温馨家庭" />
            <WelcomeTagline>
              爱，不因距离而改变 · 陪伴，不因时间而停歇
            </WelcomeTagline>
          </WelcomeCard>
          
          {/* 添加角色模态框 */}
          {isAddCharacterModalOpen && (
            <Modal onClose={closeAddCharacterModal}>
              <ModalContent>
                <ModalHeader>
                  <h3>{editingCharacter ? '编辑角色' : '添加新角色'}</h3>
                </ModalHeader>
                <AddCharacterForm>
                  <FormGroup>
                    <label>角色名称</label>
                    <input 
                      type="text" 
                      value={newCharacter.name}
                      onChange={(e) => handleNewCharacterChange('name', e.target.value)}
                      placeholder="输入角色名称"
                    />
                  </FormGroup>
                  
                  <FormGroup>
                    <label>角色头像</label>
                    <input 
                      type="file" 
                      ref={characterImageInputRef}
                      style={{ display: 'none' }}
                      onChange={handleCharacterImageSelect}
                      accept="image/*"
                    />
                    <CharacterImageUpload onClick={triggerCharacterImageInput}>
                      {characterImagePreview ? (
                        <CharacterImagePreview src={characterImagePreview} alt="角色头像预览" />
                      ) : (
                        <>
                          <UploadIcon>📷</UploadIcon>
                          <UploadText>点击上传照片作为头像</UploadText>
                        </>
                      )}
                    </CharacterImageUpload>
                    
                    {characterImagePreview && (
                      <div style={{ 
                        display: 'flex', 
                        justifyContent: 'center', 
                        marginTop: '8px' 
                      }}>
                        <button 
                          style={{
                            padding: '4px 12px',
                            background: '#f44336',
                            color: 'white',
                            border: 'none',
                            borderRadius: '4px',
                            cursor: 'pointer'
                          }}
                          onClick={(e) => {
                            e.stopPropagation();
                            setCharacterImagePreview('');
                          }}
                        >
                          移除图片
                        </button>
                      </div>
                    )}
                    
                    <label style={{ marginTop: '16px' }}>或选择表情符号作为头像</label>
                    <AvatarSelector>
                      {['👨', '👩', '👧', '👦', '👵', '👴', '🤖', '🐱', '🐶'].map(avatar => (
                        <AvatarOption 
                          key={avatar}
                          selected={newCharacter.avatar === avatar && !characterImagePreview}
                          onClick={() => {
                            handleNewCharacterChange('avatar', avatar);
                            // 清除图片预览
                            if (characterImagePreview) {
                              setCharacterImagePreview('');
                            }
                          }}
                        >
                          {avatar}
                        </AvatarOption>
                      ))}
                    </AvatarSelector>
                  </FormGroup>
                  
                  <FormGroup>
                    <label>描述</label>
                    <textarea 
                      value={newCharacter.description}
                      onChange={(e) => handleNewCharacterChange('description', e.target.value)}
                      placeholder="描述这个角色的特点..."
                      rows={3}
                    />
                  </FormGroup>
                  
                  <FormGroup>
                    <label>声音类型</label>
                    <VoiceSelector>
                      {['温柔女声', '亲切男声', '活泼童声', '关怀长辈声'].map(voice => (
                        <VoiceOption 
                          key={voice} 
                          selected={newCharacter.voice === voice}
                          onClick={() => handleNewCharacterChange('voice', voice)}
                        >
                          {voice}
                          {newCharacter.voice === voice && <span className="check">✓</span>}
                        </VoiceOption>
                      ))}
                    </VoiceSelector>
                  </FormGroup>
                  
                  <FormGroup>
                    <label>上传声音样本（可选）</label>
                    <input type="file" accept="audio/*" />
                    <small>上传3-5段该角色的声音样本，以便AI学习声音特征</small>
                  </FormGroup>
                  
                  <FormActions>
                    <button type="button" onClick={closeAddCharacterModal}>取消</button>
                    <button 
                      type="button" 
                      onClick={addNewCharacter}
                      disabled={!newCharacter.name.trim() || isTrainingCharacter}
                      className="primary"
                    >
                      {isTrainingCharacter ? '训练中...' : editingCharacter ? '保存修改' : '创建角色'}
                    </button>
                  </FormActions>
                  
                  {isTrainingCharacter && (
                    <TrainingProgress>
                      <p>正在训练角色声音模型，请稍候...</p>
                      <ProgressBar>
                        <ProgressBarInner />
                      </ProgressBar>
                    </TrainingProgress>
                  )}
                </AddCharacterForm>
              </ModalContent>
            </Modal>
          )}
          
          {/* 角色管理模态框 */}
          {isManageCharacterModalOpen && (
            <Modal onClose={closeManageCharacterModal}>
              <ModalContent>
                <ModalHeader>
                  <h3>角色管理</h3>
                </ModalHeader>
                <div style={{ padding: '16px' }}>
                  {characters.length > 0 ? (
                    <>
                      <CharacterList>
                        {characters.map(character => (
                          <CharacterManageCard key={character.id}>
                            <CharacterManageInfo>
                              <CharacterCardAvatar image={character.avatarImage}>
                                {!character.avatarImage && character.avatar}
                              </CharacterCardAvatar>
                              <div>
                                <CharacterCardName>{character.name}</CharacterCardName>
                                <CharacterCardDesc>{character.description}</CharacterCardDesc>
                              </div>
                            </CharacterManageInfo>
                            <div style={{ display: 'flex', gap: '8px' }}>
                              <ActionButton onClick={() => startEditCharacter(character)}>
                                编辑
                              </ActionButton>
                              <ActionButton 
                                className="delete"
                                onClick={() => deleteCharacter(character.id)}
                              >
                                删除
                              </ActionButton>
                            </div>
                          </CharacterManageCard>
                        ))}
                      </CharacterList>
                      <hr style={{ border: 'none', borderTop: '1px solid #eee', margin: '16px 0' }} />
                    </>
                  ) : (
                    <div style={{ textAlign: 'center', padding: '32px 16px', color: '#888' }}>
                      <p>还没有添加任何角色</p>
                    </div>
                  )}
                  
                  <button 
                    style={{
                      width: '100%',
                      padding: '12px',
                      backgroundColor: 'var(--primary-color)',
                      color: 'white',
                      border: 'none',
                      borderRadius: '8px',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: '8px',
                      cursor: 'pointer',
                      fontWeight: '500',
                      marginTop: '16px'
                    }}
                    onClick={() => {
                      setIsAddCharacterModalOpen(true);
                      setIsManageCharacterModalOpen(false);
                    }}
                  >
                    <span style={{ fontSize: '20px', fontWeight: 'bold' }}>+</span>
                    添加新角色
                  </button>
                </div>
              </ModalContent>
            </Modal>
          )}
        </RightSection>
      </MainContent>
    </AppContainer>
  );
};

// 模态框组件
interface ModalProps {
    onClose: () => void;
    children: React.ReactNode;
  }
  
  const Modal: React.FC<ModalProps> = ({ onClose, children }) => {
    return (
      <ModalOverlay onClick={onClose}>
        <ModalContainer onClick={e => e.stopPropagation()}>
          {children}
        </ModalContainer>
      </ModalOverlay>
    );
  };

// 样式组件
const AppContainer = styled.div`
  min-height: 100vh;
  padding: 20px;
  background-color: var(--background-color);
`;

const MainContent = styled.div`
  display: flex;
  max-width: 1280px;
  margin: 0 auto;
  height: calc(100vh - 40px);
  gap: 20px;
  
  @media (max-width: 768px) {
    flex-direction: column;
    height: auto;
  }
`;

const LeftSection = styled.div`
  flex: 3;
  display: flex;
  flex-direction: column;
`;

const RightSection = styled.div`
  flex: 2;
  display: flex;
  flex-direction: column;
  gap: 15px;
  max-height: 100%;
  overflow-y: auto;
`;

const ChatContainer = styled.div`
  flex: 1;
  display: flex;
  flex-direction: column;
  background-color: white;
  border-radius: 16px;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.08);
  overflow: hidden;
  max-height: 90vh; /* 您可以在这里调整最大高度 */
`;

const ChatHeader = styled.div`
  padding: 16px;
  background-color: var(--primary-color);
  color: white;
  text-align: center;
`;

const MessagesContainer = styled.div`
  flex: 1;
  padding: 16px;
  overflow-y: auto;
  background-color: #f9f9ff;
`;

const MessageBubble = styled.div<{ isAi: boolean }>`
  display: flex;
  margin-bottom: 16px;
  align-items: flex-start;
  animation: fadeIn 0.3s ease-in;
`;

const AiAvatar = styled.div`
  width: 40px;
  height: 40px;
  border-radius: 50%;
  background-color: var(--primary-color);
  color: white;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-right: 12px;
  font-weight: bold;
`;

const UserAvatar = styled.div`
  width: 40px;
  height: 40px;
  border-radius: 50%;
  background-color: var(--accent-color);
  color: white;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-right: 12px;
  font-weight: bold;
`;

const MessageContent = styled.div<{ isAi: boolean; isCharacter?: boolean }>`
  max-width: 70%;
  padding: 12px 16px;
  border-radius: 18px;
  background-color: ${props => {
    if (props.isAi) {
      return props.isCharacter ? '#f0e6ff' : 'white';
    }
    return 'var(--primary-color)';
  }};
  color: ${props => props.isAi ? 'var(--text-color)' : 'white'};
  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.1);
`;

const CharacterName = styled.div`
  font-weight: bold;
  font-size: 12px;
  margin-bottom: 4px;
  color: var(--secondary-color);
`;

const CharacterAvatar = styled.div<{ image?: string }>`
  width: 50px;
  height: 50px;
  border-radius: 8px;
  background-color: #f0e6ff;
  border: ${props => props.image ? 'none' : '2px solid var(--secondary-color)'};
  color: var(--secondary-color);
  display: flex;
  align-items: center;
  justify-content: center;
  margin-right: 12px;
  font-size: 24px;
  background-image: ${props => props.image ? `url("${props.image}")` : 'none'};
  background-size: cover;
  background-position: center;
  overflow: hidden;
`;

const FilePreview = styled.div`
  display: flex;
  align-items: center;
  padding: 8px;
  margin-bottom: 8px;
  background-color: rgba(0, 0, 0, 0.05);
  border-radius: 8px;
`;

const FileIcon = styled.div`
  font-size: 24px;
  margin-right: 10px;
`;

const FileInfo = styled.div`
  display: flex;
  flex-direction: column;
`;

const FileName = styled.div`
  font-weight: bold;
  font-size: 14px;
`;

const FileSize = styled.div`
  font-size: 12px;
  opacity: 0.7;
`;

const ModalOverlay = styled.div`
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
`;

const ModalContainer = styled.div`
  width: 90%;
  max-width: 500px;
  max-height: 80vh;
  overflow-y: auto;
  box-shadow: 0 5px 15px rgba(0, 0, 0, 0.2);
`;

const ModalHeader = styled.div`
  padding: 16px;
  border-bottom: 1px solid #eee;
  
  h3 {
    margin: 0;
    color: var(--primary-color);
  }
`;

const ModalContent = styled.div`
  background-color: white;
  border-radius: 12px;
  width: 90%;
  max-width: 500px;
  max-height: 80vh;
  overflow-y: auto;
  box-shadow: 0 5px 15px rgba(0, 0, 0, 0.2);
`;

// 角色列表组件
const CharacterList = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(160px, 1fr));
  gap: 16px;
  padding: 16px;
`;

const CharacterCard = styled.div<{ isSelected?: boolean }>`
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 16px;
  border-radius: 12px;
  cursor: pointer;
  transition: all 0.2s;
  background-color: ${props => props.isSelected ? '#f0e6ff' : '#f9f9f9'};
  border: 2px solid ${props => props.isSelected ? 'var(--secondary-color)' : 'transparent'};
  width: 160px;
  
  &:hover {
    transform: translateY(-5px);
    box-shadow: 0 5px 10px rgba(0, 0, 0, 0.1);
  }
`;

const CharacterCardAvatar = styled.div<{ image?: string }>`
  width: 120px;
  height: 120px;
  border-radius: 12px;
  background-color: #f0f0ff;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 48px;
  margin-bottom: 12px;
  background-image: ${props => props.image ? `url("${props.image}")` : 'none'};
  background-size: cover;
  background-position: center;
  overflow: hidden;
  border: ${props => props.image ? 'none' : '1px solid #ddd'};
`;

const CharacterCardName = styled.div`
  font-weight: bold;
  margin-bottom: 4px;
  font-size: 16px;
  text-align: center;
`;

const CharacterCardDesc = styled.div`
  font-size: 12px;
  color: #666;
  text-align: center;
  max-height: 36px;
  overflow: hidden;
`;

// 聊天输入区域按钮组
const ActionButtonsGroup = styled.div`
  display: flex;
  align-items: center;
`;

const CallButton = styled.button`
  padding: 0 20px;
  background-color: var(--secondary-color);
  color: white;
  border: none;
  border-radius: 24px;
  margin-left: 8px;
  cursor: pointer;
  transition: all 0.2s;
  
  &:hover {
    opacity: 0.9;
    transform: translateY(-2px);
  }
`;

const ChatInputArea = styled.div`
  display: flex;
  padding: 16px;
  background-color: white;
  border-top: 1px solid #eee;
`;

const ChatInput = styled.input`
  flex: 1;
  padding: 12px 16px;
  border: 1px solid #ddd;
  border-radius: 24px;
  font-size: 14px;
  outline: none;
  
  &:focus {
    border-color: var(--primary-color);
  }
`;

const SendButton = styled.button`
  padding: 0 20px;
  background-color: var(--primary-color);
  color: white;
  border: none;
  border-radius: 24px;
  margin-left: 8px;
  cursor: pointer;
  font-weight: bold;
  transition: all 0.2s;
  
  &:hover {
    background-color: var(--secondary-color);
    transform: translateY(-2px);
  }
`;

const FileButton = styled.button<{ active: boolean }>`
  padding: 0 20px;
  background-color: ${props => props.active ? '#4CAF50' : '#ddd'};
  color: ${props => props.active ? 'white' : '#333'};
  border: none;
  border-radius: 24px;
  margin-left: 8px;
  cursor: pointer;
  transition: all 0.2s;
  
  &:hover {
    opacity: 0.9;
  }
`;

const VoiceButton = styled.button<{ isRecording: boolean }>`
  padding: 0 20px;
  background-color: ${props => props.isRecording ? '#ff4757' : '#ddd'};
  color: ${props => props.isRecording ? 'white' : '#333'};
  border: none;
  border-radius: 24px;
  margin-left: 8px;
  cursor: pointer;
  transition: all 0.2s;
  
  &:hover {
    opacity: 0.9;
  }
`;

const FunctionCard = styled.div`
  display: flex;
  justify-content: space-around;
  background-color: var(--card-color);
  border-radius: var(--border-radius);
  box-shadow: var(--box-shadow);
  padding: 20px;
`;

const FunctionButton = styled.button`
  display: flex;
  flex-direction: column;
  align-items: center;
  background: none;
  border: none;
  cursor: pointer;
  transition: transform 0.3s;
  
  &:hover {
    transform: translateY(-5px);
  }
  
  span {
    margin-top: 8px;
    font-weight: bold;
    color: var(--text-color);
  }
`;

const FunctionIcon = styled.div`
  font-size: 32px;
  width: 64px;
  height: 64px;
  display: flex;
  align-items: center;
  justify-content: center;
  background-color: #f0f0ff;
  border-radius: 50%;
  margin-bottom: 8px;
`;

const WelcomeCard = styled.div`
  background-color: var(--card-color);
  border-radius: var(--border-radius);
  box-shadow: var(--box-shadow);
  padding: 20px;
  margin-bottom: 10px;
  text-align: center;
  
  h2 {
    color: var(--primary-color);
    margin-bottom: 12px;
  }
  
  p {
    color: var(--light-text);
    margin-bottom: 16px;
  }
`;

// 角色卡片样式
const CharactersCard = styled.div`
  background-color: var(--card-color);
  border-radius: var(--border-radius);
  box-shadow: var(--box-shadow);
  padding: 16px;
  margin-bottom: 15px;
  
  h3 {
    color: var(--primary-color);
    margin-bottom: 14px;
  }
`;

const CharacterGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(80px, 1fr));
  gap: 12px;
`;

const CharacterGridItem = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  cursor: pointer;
  transition: transform 0.2s;
  padding: 10px;
  border-radius: 8px;
  
  &:hover {
    transform: translateY(-3px);
    background-color: #f0f0f0;
  }
`;

const CharacterGridAvatar = styled.div<{ image?: string }>`
  width: 80px;
  height: 80px;
  border-radius: 10px;
  background-color: #f0f0ff;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 36px;
  margin-bottom: 8px;
  background-image: ${props => props.image ? `url("${props.image}")` : 'none'};
  background-size: cover;
  background-position: center;
  overflow: hidden;
  border: ${props => props.image ? 'none' : '1px solid #ddd'};
`;

const CharacterGridName = styled.div`
  font-size: 14px;
  text-align: center;
  font-weight: 500;
`;

// 添加角色表单样式
const AddCharacterForm = styled.div`
  padding: 16px;
`;

const FormGroup = styled.div`
  margin-bottom: 16px;
  
  label {
    display: block;
    margin-bottom: 8px;
    font-weight: 500;
  }
  
  input, textarea {
    width: 100%;
    padding: 10px;
    border: 1px solid #ddd;
    border-radius: 8px;
    font-size: 14px;
    
    &:focus {
      outline: none;
      border-color: var(--primary-color);
    }
  }
  
  small {
    display: block;
    margin-top: 4px;
    color: #666;
    font-size: 12px;
  }
`;

const AvatarSelector = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
`;

const AvatarOption = styled.div<{ selected: boolean }>`
  width: 40px;
  height: 40px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 20px;
  cursor: pointer;
  background-color: ${props => props.selected ? '#f0e6ff' : '#f0f0f0'};
  border: 2px solid ${props => props.selected ? 'var(--secondary-color)' : 'transparent'};
`;

const FormActions = styled.div`
  display: flex;
  justify-content: flex-end;
  gap: 10px;
  margin-top: 20px;
  
  button {
    padding: 10px 20px;
    border: none;
    border-radius: 8px;
    cursor: pointer;
    font-weight: 500;
    
    &.primary {
      background-color: var(--primary-color);
      color: white;
    }
    
    &:disabled {
      opacity: 0.5;
      cursor: not-allowed;
    }
  }
`;

const TrainingProgress = styled.div`
  margin-top: 20px;
  padding: 10px;
  background-color: #f9f9f9;
  border-radius: 8px;
  
  p {
    margin-bottom: 10px;
    font-size: 14px;
  }
`;

const ProgressBar = styled.div`
  height: 8px;
  background-color: #eee;
  border-radius: 4px;
  overflow: hidden;
`;

const ProgressBarInner = styled.div`
  height: 100%;
  width: 75%;
  background-color: var(--primary-color);
  border-radius: 4px;
  animation: progress 2s infinite ease-in-out;
  
  @keyframes progress {
    0% { width: 0%; }
    50% { width: 75%; }
    100% { width: 100%; }
  }
`;

const WelcomeImage = styled.img`
  max-width: 100%;
  border-radius: 8px;
  margin-bottom: 12px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
  max-height: 180px;
  object-fit: cover;
`;

const WelcomeTagline = styled.div`
  font-style: italic;
  color: var(--secondary-color);
  font-size: 14px;
  margin-top: 8px;
  padding: 0 20px;
`;

const VoiceSelector = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  margin-top: 8px;
`;

const VoiceOption = styled.div<{ selected: boolean }>`
  flex: 1;
  min-width: 120px;
  padding: 12px;
  border-radius: 8px;
  background-color: ${props => props.selected ? '#f0e6ff' : '#f0f0f0'};
  border: 2px solid ${props => props.selected ? 'var(--secondary-color)' : 'transparent'};
  cursor: pointer;
  font-size: 14px;
  text-align: center;
  position: relative;
  
  .check {
    position: absolute;
    top: 8px;
    right: 8px;
    color: var(--secondary-color);
  }
`;

const CharacterImageUpload = styled.div`
  width: 100%;
  height: 200px;
  border: 2px dashed #ddd;
  border-radius: 12px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  margin-top: 8px;
  transition: all 0.2s;
  position: relative;
  
  &:hover {
    border-color: var(--primary-color);
    background-color: #f9f9ff;
  }
`;

const CharacterImagePreview = styled.img`
  width: 100%;
  height: 100%;
  border-radius: 8px;
  object-fit: cover;
`;

const UploadText = styled.div`
  font-size: 14px;
  color: #888;
`;

const CharacterManageCard = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px;
  border-radius: 12px;
  background-color: #f9f9f9;
  margin-bottom: 12px;
  
  &:hover {
    background-color: #f0f0f0;
  }
`;

const CharacterManageInfo = styled.div`
  display: flex;
  align-items: center;
  gap: 16px;
`;

const ActionButton = styled.button`
  background-color: #f0f0f0;
  color: var(--text-color);
  border: none;
  border-radius: 6px;
  padding: 6px 12px;
  font-size: 14px;
  cursor: pointer;
  transition: all 0.2s;
  
  &:hover {
    background-color: #e0e0e0;
  }
  
  &.delete {
    color: #ff4d4f;
    
    &:hover {
      background-color: #fff1f0;
    }
  }
`;

const UploadIcon = styled.div`
  font-size: 48px;
  margin-bottom: 16px;
`;

export default HomePage;
