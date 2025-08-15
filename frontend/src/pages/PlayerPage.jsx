import { useState, useEffect, useRef } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Slider } from '@/components/ui/slider'
import { useToast } from '@/hooks/use-toast'
import { 
  Play, 
  Pause, 
  Volume2, 
  VolumeX, 
  Maximize, 
  Minimize,
  ArrowLeft,
  RotateCcw,
  Settings,
  Heart,
  Info,
  Star,
  Calendar,
  Clock,
  User
} from 'lucide-react'

export function PlayerPage() {
  const location = useLocation()
  const navigate = useNavigate()
  const videoRef = useRef(null)
  const { toast } = useToast()
  
  const [isPlaying, setIsPlaying] = useState(false)
  const [isMuted, setIsMuted] = useState(false)
  const [volume, setVolume] = useState([100])
  const [currentTime, setCurrentTime] = useState(0)
  const [duration, setDuration] = useState(0)
  const [isFullscreen, setIsFullscreen] = useState(false)
  const [showControls, setShowControls] = useState(true)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [showInfo, setShowInfo] = useState(false)

  // URL parametrelerinden video bilgilerini al
  const streamData = location.state || {}
  const {
    streamUrl,
    title = 'Bilinmeyen İçerik',
    type = 'live',
    poster,
    logo,
    plot,
    cast,
    director,
    genre,
    rating,
    duration: movieDuration,
    releaseDate
  } = streamData

  useEffect(() => {
    if (!streamUrl) {
      toast({
        title: "Hata",
        description: "Oynatılacak içerik bulunamadı",
        variant: "destructive",
      })
      navigate(-1)
      return
    }

    // Video elementini ayarla
    const video = videoRef.current
    if (video) {
      video.src = streamUrl
      video.load()
    }

    // Kontrolleri otomatik gizleme
    let hideControlsTimeout
    const resetHideControlsTimeout = () => {
      clearTimeout(hideControlsTimeout)
      setShowControls(true)
      hideControlsTimeout = setTimeout(() => {
        if (isPlaying) {
          setShowControls(false)
        }
      }, 3000)
    }

    const handleMouseMove = () => resetHideControlsTimeout()
    const handleKeyPress = (e) => {
      switch (e.code) {
        case 'Space':
          e.preventDefault()
          togglePlay()
          break
        case 'KeyF':
          toggleFullscreen()
          break
        case 'KeyM':
          toggleMute()
          break
        case 'Escape':
          if (isFullscreen) {
            exitFullscreen()
          }
          break
      }
    }

    document.addEventListener('mousemove', handleMouseMove)
    document.addEventListener('keydown', handleKeyPress)

    return () => {
      clearTimeout(hideControlsTimeout)
      document.removeEventListener('mousemove', handleMouseMove)
      document.removeEventListener('keydown', handleKeyPress)
    }
  }, [streamUrl, isPlaying, isFullscreen])

  const handleVideoLoad = () => {
    setLoading(false)
    setError('')
  }

  const handleVideoError = () => {
    setLoading(false)
    setError('Video yüklenirken bir hata oluştu. Lütfen daha sonra tekrar deneyin.')
  }

  const handleTimeUpdate = () => {
    const video = videoRef.current
    if (video) {
      setCurrentTime(video.currentTime)
      setDuration(video.duration || 0)
    }
  }

  const togglePlay = () => {
    const video = videoRef.current
    if (video) {
      if (isPlaying) {
        video.pause()
      } else {
        video.play()
      }
      setIsPlaying(!isPlaying)
    }
  }

  const toggleMute = () => {
    const video = videoRef.current
    if (video) {
      video.muted = !isMuted
      setIsMuted(!isMuted)
    }
  }

  const handleVolumeChange = (newVolume) => {
    const video = videoRef.current
    if (video) {
      video.volume = newVolume[0] / 100
      setVolume(newVolume)
      setIsMuted(newVolume[0] === 0)
    }
  }

  const handleSeek = (newTime) => {
    const video = videoRef.current
    if (video && duration > 0) {
      video.currentTime = (newTime[0] / 100) * duration
    }
  }

  const toggleFullscreen = () => {
    const container = document.querySelector('.player-container')
    if (!isFullscreen) {
      if (container.requestFullscreen) {
        container.requestFullscreen()
      }
    } else {
      if (document.exitFullscreen) {
        document.exitFullscreen()
      }
    }
    setIsFullscreen(!isFullscreen)
  }

  const exitFullscreen = () => {
    if (document.exitFullscreen) {
      document.exitFullscreen()
    }
    setIsFullscreen(false)
  }

  const formatTime = (seconds) => {
    if (!seconds || isNaN(seconds)) return '00:00'
    const mins = Math.floor(seconds / 60)
    const secs = Math.floor(seconds % 60)
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`
  }

  const handleAddToFavorites = async () => {
    try {
      const response = await fetch('/api/iptv/favorites', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify({
          content_type: type === 'live' ? 'channel' : type,
          content_id: streamUrl.split('/').pop().split('.')[0], // Stream ID'yi URL'den çıkar
          content_name: title,
          provider_id: 1
        })
      })

      if (response.ok) {
        const data = await response.json()
        if (data.success) {
          toast({
            title: "Başarılı",
            description: "Favorilere eklendi",
          })
        } else {
          toast({
            title: "Uyarı",
            description: data.message,
            variant: "destructive",
          })
        }
      }
    } catch (error) {
      toast({
        title: "Hata",
        description: "Favorilere eklenirken bir hata oluştu",
        variant: "destructive",
      })
    }
  }

  return (
    <div className="min-h-screen bg-black">
      {/* Video Container */}
      <div className="player-container relative w-full h-screen">
        {/* Video Element */}
        <video
          ref={videoRef}
          className="w-full h-full object-contain"
          onLoadedData={handleVideoLoad}
          onError={handleVideoError}
          onTimeUpdate={handleTimeUpdate}
          onPlay={() => setIsPlaying(true)}
          onPause={() => setIsPlaying(false)}
          poster={poster || logo}
          playsInline
        />

        {/* Loading Overlay */}
        {loading && (
          <div className="absolute inset-0 bg-black/80 flex items-center justify-center">
            <div className="text-center">
              <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-blue-500 mb-4"></div>
              <p className="text-white text-lg">Yükleniyor...</p>
            </div>
          </div>
        )}

        {/* Error Overlay */}
        {error && (
          <div className="absolute inset-0 bg-black/80 flex items-center justify-center">
            <div className="text-center max-w-md p-6">
              <div className="text-red-500 text-6xl mb-4">⚠️</div>
              <h3 className="text-white text-xl font-semibold mb-2">Oynatma Hatası</h3>
              <p className="text-slate-300 mb-6">{error}</p>
              <div className="flex gap-3 justify-center">
                <Button onClick={() => window.location.reload()} className="bg-blue-600 hover:bg-blue-700">
                  <RotateCcw className="h-4 w-4 mr-2" />
                  Yeniden Dene
                </Button>
                <Button onClick={() => navigate(-1)} variant="outline">
                  <ArrowLeft className="h-4 w-4 mr-2" />
                  Geri Dön
                </Button>
              </div>
            </div>
          </div>
        )}

        {/* Controls Overlay */}
        {showControls && !loading && !error && (
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-black/50">
            {/* Top Bar */}
            <div className="absolute top-0 left-0 right-0 p-4 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => navigate(-1)}
                  className="text-white hover:bg-white/20"
                >
                  <ArrowLeft className="h-5 w-5" />
                </Button>
                <div>
                  <h1 className="text-white font-semibold text-lg">{title}</h1>
                  <Badge variant="secondary" className="bg-white/20 text-white">
                    {type === 'live' ? 'Canlı Yayın' : type === 'movie' ? 'Film' : 'Dizi'}
                  </Badge>
                </div>
              </div>
              
              <div className="flex items-center gap-2">
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={handleAddToFavorites}
                  className="text-white hover:bg-white/20"
                >
                  <Heart className="h-5 w-5" />
                </Button>
                {(plot || cast || director) && (
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => setShowInfo(!showInfo)}
                    className="text-white hover:bg-white/20"
                  >
                    <Info className="h-5 w-5" />
                  </Button>
                )}
              </div>
            </div>

            {/* Bottom Controls */}
            <div className="absolute bottom-0 left-0 right-0 p-4">
              {/* Progress Bar (sadece VOD için) */}
              {type !== 'live' && duration > 0 && (
                <div className="mb-4">
                  <Slider
                    value={[duration > 0 ? (currentTime / duration) * 100 : 0]}
                    onValueChange={handleSeek}
                    max={100}
                    step={0.1}
                    className="w-full"
                  />
                  <div className="flex justify-between text-white text-sm mt-1">
                    <span>{formatTime(currentTime)}</span>
                    <span>{formatTime(duration)}</span>
                  </div>
                </div>
              )}

              {/* Control Buttons */}
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <Button
                    size="lg"
                    onClick={togglePlay}
                    className="bg-white/20 hover:bg-white/30 text-white"
                  >
                    {isPlaying ? <Pause className="h-6 w-6" /> : <Play className="h-6 w-6" />}
                  </Button>

                  <div className="flex items-center gap-2">
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={toggleMute}
                      className="text-white hover:bg-white/20"
                    >
                      {isMuted ? <VolumeX className="h-5 w-5" /> : <Volume2 className="h-5 w-5" />}
                    </Button>
                    <div className="w-24">
                      <Slider
                        value={volume}
                        onValueChange={handleVolumeChange}
                        max={100}
                        step={1}
                      />
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={toggleFullscreen}
                    className="text-white hover:bg-white/20"
                  >
                    {isFullscreen ? <Minimize className="h-5 w-5" /> : <Maximize className="h-5 w-5" />}
                  </Button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Info Panel */}
        {showInfo && (plot || cast || director) && (
          <div className="absolute top-20 right-4 w-80 max-h-96 overflow-y-auto">
            <Card className="bg-black/80 border-slate-700 backdrop-blur-sm">
              <CardContent className="p-4">
                <h3 className="text-white font-semibold mb-3">{title}</h3>
                
                {/* Film/Dizi Bilgileri */}
                <div className="space-y-2 text-sm">
                  {genre && (
                    <div className="flex items-center gap-2 text-slate-300">
                      <Badge variant="secondary" className="bg-slate-700 text-slate-300">
                        {genre}
                      </Badge>
                    </div>
                  )}
                  
                  <div className="flex items-center gap-4 text-slate-400">
                    {releaseDate && (
                      <div className="flex items-center gap-1">
                        <Calendar className="h-4 w-4" />
                        {releaseDate}
                      </div>
                    )}
                    {movieDuration && (
                      <div className="flex items-center gap-1">
                        <Clock className="h-4 w-4" />
                        {movieDuration}
                      </div>
                    )}
                    {rating && (
                      <div className="flex items-center gap-1">
                        <Star className="h-4 w-4" />
                        {rating}
                      </div>
                    )}
                  </div>

                  {plot && (
                    <div>
                      <h4 className="text-white font-medium mb-1">Özet</h4>
                      <p className="text-slate-300 text-sm leading-relaxed">{plot}</p>
                    </div>
                  )}

                  {director && (
                    <div>
                      <h4 className="text-white font-medium mb-1">Yönetmen</h4>
                      <p className="text-slate-300 text-sm">{director}</p>
                    </div>
                  )}

                  {cast && (
                    <div>
                      <h4 className="text-white font-medium mb-1">Oyuncular</h4>
                      <p className="text-slate-300 text-sm">{cast}</p>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>
        )}
      </div>
    </div>
  )
}

