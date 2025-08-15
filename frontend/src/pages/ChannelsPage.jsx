import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { useToast } from '@/hooks/use-toast'
import { 
  Play, 
  Heart, 
  Search, 
  Filter,
  Tv,
  Loader2,
  Grid3X3,
  List
} from 'lucide-react'

export function ChannelsPage() {
  const [channels, setChannels] = useState([])
  const [categories, setCategories] = useState([])
  const [filteredChannels, setFilteredChannels] = useState([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('all')
  const [viewMode, setViewMode] = useState('grid')
  const navigate = useNavigate()
  const { toast } = useToast()

  useEffect(() => {
    fetchCategories()
    fetchChannels()
  }, [])

  useEffect(() => {
    filterChannels()
  }, [channels, searchTerm, selectedCategory])

  const fetchCategories = async () => {
    try {
      const response = await fetch('/api/iptv/categories/live', {
        credentials: 'include'
      })
      if (response.ok) {
        const data = await response.json()
        if (data.success) {
          setCategories(data.categories || [])
        }
      }
    } catch (error) {
      console.error('Kategoriler alınamadı:', error)
    }
  }

  const fetchChannels = async () => {
    try {
      const response = await fetch('/api/iptv/channels', {
        credentials: 'include'
      })
      if (response.ok) {
        const data = await response.json()
        if (data.success) {
          setChannels(data.channels || [])
        } else {
          toast({
            title: "Hata",
            description: data.message || "Kanallar yüklenemedi",
            variant: "destructive",
          })
        }
      }
    } catch (error) {
      toast({
        title: "Bağlantı Hatası",
        description: "Kanallar yüklenirken bir hata oluştu",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  const filterChannels = () => {
    let filtered = channels

    // Kategori filtresi
    if (selectedCategory !== 'all') {
      filtered = filtered.filter(channel => 
        channel.category_id === selectedCategory
      )
    }

    // Arama filtresi
    if (searchTerm) {
      filtered = filtered.filter(channel =>
        channel.name.toLowerCase().includes(searchTerm.toLowerCase())
      )
    }

    setFilteredChannels(filtered)
  }

  const handlePlay = async (channel) => {
    try {
      const response = await fetch('/api/iptv/stream-url', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify({
          type: 'live',
          stream_id: channel.stream_id
        })
      })

      if (response.ok) {
        const data = await response.json()
        if (data.success) {
          // Player sayfasına yönlendir
          navigate('/player', { 
            state: { 
              streamUrl: data.stream_url,
              title: channel.name,
              type: 'live',
              logo: channel.logo
            } 
          })
        }
      }
    } catch (error) {
      toast({
        title: "Oynatma Hatası",
        description: "Kanal oynatılırken bir hata oluştu",
        variant: "destructive",
      })
    }
  }

  const handleAddToFavorites = async (channel) => {
    try {
      const response = await fetch('/api/iptv/favorites', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify({
          content_type: 'channel',
          content_id: channel.stream_id,
          content_name: channel.name,
          provider_id: 1
        })
      })

      if (response.ok) {
        const data = await response.json()
        if (data.success) {
          toast({
            title: "Başarılı",
            description: "Kanal favorilere eklendi",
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

  if (loading) {
    return (
      <div className="p-6">
        <div className="flex items-center justify-center h-64">
          <Loader2 className="h-8 w-8 animate-spin text-blue-500" />
          <span className="ml-2 text-white">Kanallar yükleniyor...</span>
        </div>
      </div>
    )
  }

  return (
    <div className="p-6 space-y-6">
      {/* Başlık */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-white mb-2">Canlı TV Kanalları</h1>
          <p className="text-slate-400">{filteredChannels.length} kanal bulundu</p>
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant={viewMode === 'grid' ? 'default' : 'outline'}
            size="sm"
            onClick={() => setViewMode('grid')}
          >
            <Grid3X3 className="h-4 w-4" />
          </Button>
          <Button
            variant={viewMode === 'list' ? 'default' : 'outline'}
            size="sm"
            onClick={() => setViewMode('list')}
          >
            <List className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {/* Filtreler */}
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-slate-400" />
          <Input
            placeholder="Kanal ara..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10 bg-slate-800 border-slate-700 text-white"
          />
        </div>
        <Select value={selectedCategory} onValueChange={setSelectedCategory}>
          <SelectTrigger className="w-full sm:w-48 bg-slate-800 border-slate-700 text-white">
            <Filter className="h-4 w-4 mr-2" />
            <SelectValue placeholder="Kategori seçin" />
          </SelectTrigger>
          <SelectContent className="bg-slate-800 border-slate-700">
            <SelectItem value="all" className="text-white">Tüm Kategoriler</SelectItem>
            {categories.map((category) => (
              <SelectItem key={category.category_id} value={category.category_id} className="text-white">
                {category.category_name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Kanal Listesi */}
      {filteredChannels.length === 0 ? (
        <div className="text-center py-12">
          <Tv className="h-16 w-16 text-slate-600 mx-auto mb-4" />
          <h3 className="text-xl font-semibold text-white mb-2">Kanal bulunamadı</h3>
          <p className="text-slate-400">Arama kriterlerinizi değiştirmeyi deneyin</p>
        </div>
      ) : (
        <div className={
          viewMode === 'grid' 
            ? "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6"
            : "space-y-4"
        }>
          {filteredChannels.map((channel) => (
            <Card key={channel.stream_id} className="bg-slate-800 border-slate-700 hover:bg-slate-750 transition-colors group">
              <CardContent className={viewMode === 'grid' ? "p-4" : "p-4 flex items-center gap-4"}>
                {/* Logo */}
                <div className={`${viewMode === 'grid' ? 'mb-3' : ''} flex-shrink-0`}>
                  {channel.logo ? (
                    <img
                      src={channel.logo}
                      alt={channel.name}
                      className={`${viewMode === 'grid' ? 'w-full h-32' : 'w-16 h-16'} object-cover rounded-lg bg-slate-700`}
                      onError={(e) => {
                        e.target.style.display = 'none'
                        e.target.nextSibling.style.display = 'flex'
                      }}
                    />
                  ) : null}
                  <div 
                    className={`${viewMode === 'grid' ? 'w-full h-32' : 'w-16 h-16'} bg-slate-700 rounded-lg flex items-center justify-center ${channel.logo ? 'hidden' : 'flex'}`}
                  >
                    <Tv className={`${viewMode === 'grid' ? 'h-8 w-8' : 'h-6 w-6'} text-slate-500`} />
                  </div>
                </div>

                <div className="flex-1 min-w-0">
                  <h3 className="font-semibold text-white truncate mb-1">{channel.name}</h3>
                  {channel.category_name && (
                    <Badge variant="secondary" className="mb-2 bg-slate-700 text-slate-300">
                      {channel.category_name}
                    </Badge>
                  )}
                  
                  <div className="flex items-center gap-2 mt-2">
                    <Button
                      size="sm"
                      onClick={() => handlePlay(channel)}
                      className="bg-blue-600 hover:bg-blue-700"
                    >
                      <Play className="h-4 w-4 mr-1" />
                      İzle
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handleAddToFavorites(channel)}
                      className="border-slate-600 hover:bg-slate-700"
                    >
                      <Heart className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}

