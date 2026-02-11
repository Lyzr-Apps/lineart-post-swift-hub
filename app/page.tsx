'use client'

import { useState } from 'react'
import { callAIAgent } from '@/lib/aiAgent'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Loader2, Copy, Download, RefreshCw, Check } from 'lucide-react'

const MANAGER_AGENT_ID = '698c08fc7555c8747a893004'

interface GeneratedPost {
  postText: string
  hashtags: string
  visualTheme: string
  imageUrl: string
}

interface AgentResponse {
  status: string
  result?: {
    summary?: string
    data?: {
      post_text?: string
      hashtags?: string
      visual_theme?: string
      image_url?: string
    }
  }
  metadata?: {
    agent_name?: string
    timestamp?: string
  }
}

const VISUAL_STYLES = [
  'Abstract Lines',
  'Figurative',
  'Geometric Minimal',
  'Hand-drawn'
]

const TONE_OPTIONS = [
  'Professional',
  'Conversational',
  'Inspirational',
  'Educational'
]

export default function Home() {
  const [topic, setTopic] = useState('')
  const [style, setStyle] = useState('Abstract Lines')
  const [tone, setTone] = useState('Professional')
  const [isGenerating, setIsGenerating] = useState(false)
  const [generatedPost, setGeneratedPost] = useState<GeneratedPost | null>(null)
  const [editedPostText, setEditedPostText] = useState('')
  const [showHashtags, setShowHashtags] = useState(true)
  const [error, setError] = useState('')
  const [copiedText, setCopiedText] = useState(false)
  const [imageError, setImageError] = useState(false)

  const characterCount = editedPostText.length || generatedPost?.postText.length || 0

  const handleGenerate = async () => {
    if (!topic.trim()) {
      setError('Please enter a topic for your LinkedIn post')
      return
    }

    setIsGenerating(true)
    setError('')
    setGeneratedPost(null)
    setImageError(false)

    try {
      const prompt = `Topic: ${topic}\nStyle: ${style}\nTone: ${tone}\n\nPlease generate a LinkedIn post with matching line art visual.`

      const result = await callAIAgent(prompt, MANAGER_AGENT_ID)

      if (result.success && result.response) {
        const response = result.response as AgentResponse

        if (response.status === 'success' && response.result?.data) {
          const data = response.result.data
          const newPost: GeneratedPost = {
            postText: data.post_text || '',
            hashtags: data.hashtags || '',
            visualTheme: data.visual_theme || '',
            imageUrl: data.image_url || ''
          }
          setGeneratedPost(newPost)
          setEditedPostText(newPost.postText)
        } else {
          setError(response.result?.summary || 'Failed to generate post. Please try again.')
        }
      } else {
        setError('Failed to generate post. Please try again.')
      }
    } catch (err) {
      console.error('Generation error:', err)
      setError('An error occurred while generating your post. Please try again.')
    } finally {
      setIsGenerating(false)
    }
  }

  const handleCopyText = async () => {
    const textToCopy = showHashtags
      ? `${editedPostText}\n\n${generatedPost?.hashtags || ''}`
      : editedPostText

    try {
      await navigator.clipboard.writeText(textToCopy)
      setCopiedText(true)
      setTimeout(() => setCopiedText(false), 2000)
    } catch (err) {
      console.error('Copy failed:', err)
    }
  }

  const handleDownloadImage = () => {
    if (generatedPost?.imageUrl) {
      const link = document.createElement('a')
      link.href = generatedPost.imageUrl
      link.download = 'linkedin-visual.png'
      link.target = '_blank'
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
    }
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border bg-card">
        <div className="max-w-7xl mx-auto px-6 py-6">
          <h1 className="text-3xl font-serif font-bold tracking-tight">LinkedIn Post Generator</h1>
          <p className="text-sm text-muted-foreground mt-1 font-sans">Create engaging posts with custom line art visuals</p>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-6 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Left Panel - Input */}
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="font-serif text-xl">Create Your Post</CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* Topic Input */}
                <div className="space-y-2">
                  <Label htmlFor="topic" className="text-sm font-sans font-medium">What do you want to post about?</Label>
                  <Textarea
                    id="topic"
                    value={topic}
                    onChange={(e) => setTopic(e.target.value)}
                    placeholder="Enter your topic or idea for the LinkedIn post..."
                    className="min-h-[120px] font-sans resize-none"
                  />
                </div>

                {/* Visual Style */}
                <div className="space-y-2">
                  <Label className="text-sm font-sans font-medium">Visual Style</Label>
                  <div className="flex flex-wrap gap-2">
                    {VISUAL_STYLES.map((s) => (
                      <button
                        key={s}
                        onClick={() => setStyle(s)}
                        className={`px-4 py-2 text-sm font-sans transition-colors ${
                          style === s
                            ? 'bg-primary text-primary-foreground'
                            : 'bg-secondary text-secondary-foreground hover:bg-muted'
                        }`}
                      >
                        {s}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Tone */}
                <div className="space-y-2">
                  <Label htmlFor="tone" className="text-sm font-sans font-medium">Tone</Label>
                  <Select value={tone} onValueChange={setTone}>
                    <SelectTrigger id="tone" className="font-sans">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {TONE_OPTIONS.map((t) => (
                        <SelectItem key={t} value={t} className="font-sans">
                          {t}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                {/* Generate Button */}
                <Button
                  onClick={handleGenerate}
                  disabled={isGenerating || !topic.trim()}
                  className="w-full font-sans font-medium"
                  size="lg"
                >
                  {isGenerating ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Creating your post and visual...
                    </>
                  ) : (
                    'Generate Post'
                  )}
                </Button>

                {/* Error Display */}
                {error && (
                  <div className="p-4 bg-destructive/10 border border-destructive/20 text-destructive text-sm font-sans">
                    {error}
                  </div>
                )}

                {/* Character Count Guidance */}
                <div className="text-xs text-muted-foreground font-sans text-center">
                  Optimal LinkedIn post length: ~1300 characters
                </div>
              </CardContent>
            </Card>

            {/* Agent Info */}
            <Card>
              <CardContent className="pt-6">
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="text-xs font-sans font-medium text-muted-foreground uppercase tracking-wide">Powered By</h3>
                      <p className="text-sm font-sans mt-1">Post Creation Coordinator</p>
                    </div>
                    <Badge variant="secondary" className="font-sans text-xs">Manager Agent</Badge>
                  </div>
                  <div className="h-px bg-border" />
                  <div className="grid grid-cols-2 gap-3 text-xs font-sans">
                    <div>
                      <p className="text-muted-foreground">LinkedIn Copy Agent</p>
                      <Badge variant="outline" className="mt-1 text-xs">Text Generation</Badge>
                    </div>
                    <div>
                      <p className="text-muted-foreground">Line Art Visual Agent</p>
                      <Badge variant="outline" className="mt-1 text-xs">Image Generation</Badge>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Right Panel - Output */}
          <div className="space-y-6">
            {!generatedPost && !isGenerating && (
              <Card className="min-h-[400px] flex items-center justify-center">
                <CardContent className="text-center py-12">
                  <div className="space-y-4">
                    <div className="w-16 h-16 mx-auto bg-muted flex items-center justify-center">
                      <RefreshCw className="h-8 w-8 text-muted-foreground" />
                    </div>
                    <div>
                      <h3 className="font-serif text-lg font-semibold mb-2">Ready to Create</h3>
                      <p className="text-sm text-muted-foreground font-sans max-w-sm mx-auto">
                        Enter a topic and customize your preferences, then click Generate Post to create your content.
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}

            {isGenerating && (
              <Card className="min-h-[400px] flex items-center justify-center">
                <CardContent className="text-center py-12">
                  <Loader2 className="h-12 w-12 animate-spin text-primary mx-auto mb-4" />
                  <p className="text-sm text-muted-foreground font-sans">Generating your post and visual...</p>
                </CardContent>
              </Card>
            )}

            {generatedPost && (
              <>
                {/* Text Preview Card */}
                <Card>
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-4">
                    <CardTitle className="font-serif text-lg">Post Text</CardTitle>
                    <div className="flex items-center gap-2">
                      <Badge variant="secondary" className="font-sans text-xs">
                        {characterCount} chars
                      </Badge>
                      <Button
                        onClick={handleCopyText}
                        size="sm"
                        variant="outline"
                        className="font-sans"
                      >
                        {copiedText ? (
                          <>
                            <Check className="mr-2 h-4 w-4" />
                            Copied
                          </>
                        ) : (
                          <>
                            <Copy className="mr-2 h-4 w-4" />
                            Copy Text
                          </>
                        )}
                      </Button>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <Textarea
                      value={editedPostText}
                      onChange={(e) => setEditedPostText(e.target.value)}
                      className="min-h-[200px] font-sans resize-none"
                    />

                    {generatedPost.hashtags && (
                      <div className="space-y-2">
                        <div className="flex items-center gap-2">
                          <Label className="text-sm font-sans font-medium">Hashtags</Label>
                          <button
                            onClick={() => setShowHashtags(!showHashtags)}
                            className="text-xs text-muted-foreground hover:text-foreground font-sans"
                          >
                            {showHashtags ? 'Hide' : 'Show'}
                          </button>
                        </div>
                        {showHashtags && (
                          <div className="flex flex-wrap gap-2">
                            {generatedPost.hashtags.split(' ').map((tag, i) => (
                              <Badge key={i} variant="outline" className="font-sans text-xs">
                                {tag}
                              </Badge>
                            ))}
                          </div>
                        )}
                      </div>
                    )}
                  </CardContent>
                </Card>

                {/* Image Preview Card */}
                <Card>
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-4">
                    <CardTitle className="font-serif text-lg">Visual Asset</CardTitle>
                    <div className="flex items-center gap-2">
                      {generatedPost.visualTheme && (
                        <Badge variant="secondary" className="font-sans text-xs">
                          {generatedPost.visualTheme}
                        </Badge>
                      )}
                      <Button
                        onClick={handleDownloadImage}
                        size="sm"
                        variant="outline"
                        className="font-sans"
                        disabled={!generatedPost.imageUrl || imageError}
                      >
                        <Download className="mr-2 h-4 w-4" />
                        Download
                      </Button>
                    </div>
                  </CardHeader>
                  <CardContent>
                    {generatedPost.imageUrl && !imageError ? (
                      <div className="border border-border overflow-hidden bg-muted">
                        <img
                          src={generatedPost.imageUrl}
                          alt={generatedPost.visualTheme || 'Generated visual'}
                          className="w-full h-auto object-contain max-h-[500px]"
                          onError={() => setImageError(true)}
                        />
                      </div>
                    ) : generatedPost.imageUrl && imageError ? (
                      <div className="border border-border bg-muted p-12 text-center">
                        <p className="text-sm text-muted-foreground font-sans">Image failed to load</p>
                      </div>
                    ) : (
                      <div className="border border-border bg-muted p-12 text-center">
                        <p className="text-sm text-muted-foreground font-sans">No image generated</p>
                      </div>
                    )}
                  </CardContent>
                </Card>

                {/* Regenerate Visual Option */}
                <Button
                  onClick={handleGenerate}
                  variant="outline"
                  className="w-full font-sans"
                  disabled={isGenerating}
                >
                  <RefreshCw className="mr-2 h-4 w-4" />
                  Regenerate Post & Visual
                </Button>
              </>
            )}
          </div>
        </div>
      </main>
    </div>
  )
}
