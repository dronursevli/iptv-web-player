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
  PlaySquare,
  Loader2,
  Grid3X3,
  List,
  Star,
  Calendar,
  Info
} from 'lucide-react'

export function SeriesPage() {
  const [series, setSeries] = useState([])
  const [categories, setCategories] = useState([])
  const [filteredSeries, setFilteredSeries] = useState([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('all')
  const [viewMode, setViewMode] = useState('grid')
  const navigate = useNavigate()
  const { toast } = useToast()

  useEffect(() => {
    fetchCategories()
    fetchSeries()
  }, [])

  useEffect(() => {
    filterSeries()
  }, [series, searchTerm, selectedCategory])

  const fetchCategories = async () => {
    try {
      const response = await fetch('/api/iptv/categories/series', {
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

  const fetchSeries = async () => {
    try {
      const response = await fetch('/api/iptv/series', {
        credentials: 'include'
      })
      if (response.ok) {
        const data = await response.json()
        if (data.success) {
          setSeries(data.series || [])
        } else {
          toast({
            title: "Hata",
            description: data.message || "Diziler yüklenemedi",
            variant: "destructive",
          })
        }
      }
    } catch (error) {
      toast({
        title: "Bağlantı Hatası",
        description: "Diziler yüklenirken bir hata oluştu",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  const filterSeries = () => {
    let filtered = series

    // Kategori filtresi
    if (selectedCategory !== 'all') {
      filtered = filtered.filter(serie => 
        serie.category_id === selectedCategory
      )
    }

    // Arama filtresi
    if (searchTerm) {
      filtered = filtered.filter(serie =>
        serie.name.toLowerCase().includes(searchTerm.toLowerCase())
      )
    }

    setFilteredSeries(filtered)
  }

  const handleViewSeries = (serie) => {
    // Dizi detayları için ayrı bir sayfa veya modal açılabilir
    // Şimdilik basit bir bilgilendirme gösterelim
    toast({
      title: serie.name,
      description: "Dizi bölümleri yakında eklenecek",
    })
  }

  const handleAddToFavorites = async (serie) => {
    try {
      const response = await fetch('/api/iptv/favorites', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify({
          content_type: 'series',
          content_id: serie.series_id,
          content_name: serie.name,
          provider_id: 1
        })
      })

      if (response.ok) {
        const data = await response.json()
        if (data.success) {
          toast({
            title: "Başarılı",
            description: "Dizi favorilere eklendi",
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
          <span className="ml-2 text-white">Diziler yükleniyor...</span>
        </div>
      </div>
    )
  }

  return (
    <div className="p-6 space-y-6">
      {/* Başlık */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-white mb-2">Diziler</h1>
          <p className="text-slate-400">{filteredSeries.length} dizi bulundu</p>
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
            placeholder="Dizi ara..."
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

      {/* Dizi Listesi */}
      {filteredSeries.length === 0 ? (
        <div className="text-center py-12">
          <PlaySquare className="h-16 w-16 text-slate-600 mx-auto mb-4" />
          <h3 className="text-xl font-semibold text-white mb-2">Dizi bulunamadı</h3>
          <p className="text-slate-400">Arama kriterlerinizi değiştirmeyi deneyin</p>
        </div>
      ) : (
        <div className={
          viewMode === 'grid' 
            ? "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6"
            : "space-y-4"
        }>
          {filteredSeries.map((serie) => (
            <Card key={serie.series_id} className="bg-slate-800 border-slate-700 hover:bg-slate-750 transition-colors group">
              <CardContent className={viewMode === 'grid' ? "p-4" : "p-4 flex gap-4"}>
                {/* Poster */}
                <div className={`${viewMode === 'grid' ? 'mb-3' : ''} flex-shrink-0`}>
                  {serie.cover ? (
                    <img
                      src={serie.cover}
                      alt={serie.name}
                      className={`${viewMode === 'grid' ? 'w-full h-48' : 'w-24 h-36'} object-cover rounded-lg bg-slate-700`}
                      onError={(e) => {
                        e.target.style.display = 'none'
                        e.target.nextSibling.style.display = 'flex'
                      }}
                    />
                  ) : null}
                  <div 
                    className={`${viewMode === 'grid' ? 'w-full h-48' : 'w-24 h-36'} bg-slate-700 rounded-lg flex items-center justify-center ${serie.cover ? 'hidden' : 'flex'}`}
                  >
                    <PlaySquare className={`${viewMode === 'grid' ? 'h-12 w-12' : 'h-8 w-8'} text-slate-500`} />
                  </div>
                </div>

                <div className="flex-1 min-w-0">
                  <h3 className="font-semibold text-white truncate mb-1">{serie.name}</h3>
                  
                  {/* Dizi Bilgileri */}
                  <div className="space-y-1 mb-3">
                    {serie.genre && (
                      <Badge variant="secondary" className="bg-slate-700 text-slate-300 text-xs">
                        {serie.genre}
                      </Badge>
                    )}
                    
                    <div className="flex items-center gap-3 text-xs text-slate-400">
                      {serie.release_date && (
                        <div className="flex items-center gap-1">
                          <Calendar className="h-3 w-3" />
                          {serie.release_date}
                        </div>
                      )}
                      {serie.rating && (
                        <div className="flex items-center gap-1">
                          <Star className="h-3 w-3" />
                          {serie.rating}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Açıklama (sadece liste görünümünde) */}
                  {viewMode === 'list' && serie.plot && (
                    <p className="text-sm text-slate-400 mb-3 line-clamp-2">
                      {serie.plot}
                    </p>
                  )}

                  {/* Oyuncu ve Yönetmen Bilgileri (sadece liste görünümünde) */}
                  {viewMode === 'list' && (
                    <div className="space-y-1 mb-3 text-xs text-slate-400">
                      {serie.director && (
                        <p><span className="font-medium">Yönetmen:</span> {serie.director}</p>
                      )}
                      {serie.cast && (
                        <p><span className="font-medium">Oyuncular:</span> {serie.cast.length > 100 ? serie.cast.substring(0, 100) + '...' : serie.cast}</p>
                      )}
                    </div>
                  )}
                  
                  <div className="flex items-center gap-2">
                    <Button
                      size="sm"
                      onClick={() => handleViewSeries(serie)}
                      className="bg-purple-600 hover:bg-purple-700"
                    >
                      <Info className="h-4 w-4 mr-1" />
                      Detay
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handleAddToFavorites(serie)}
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

