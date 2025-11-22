import { useEffect, useState } from 'react'
export default function Home(){
  const [authUrl, setAuthUrl] = useState(null)
  const [video, setVideo] = useState(null)
  const [loading, setLoading] = useState(false)
  const [commentText, setCommentText] = useState('')
  const [replyMap, setReplyMap] = useState({})
  const [notes, setNotes] = useState([])
  const [noteText, setNoteText] = useState('')

  useEffect(()=>{
    fetchAuthUrl()
    fetchVideo()
    fetchNotes()
  },[])

  async function fetchAuthUrl(){ try{ const r = await fetch('/api/auth/oauth-url'); const j = await r.json(); setAuthUrl(j.url) }catch(e){} }
  async function fetchVideo(){ setLoading(true); const r = await fetch('/api/youtube/getVideo'); if(r.status===401){ setLoading(false); setVideo(null); return } const j = await r.json(); setVideo(j.item); setLoading(false) }
  async function postComment(){ if(!commentText) return; await fetch('/api/youtube/comment',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({text:commentText})}); setCommentText(''); fetchVideo() }
  async function postReply(parentId){ const text = replyMap[parentId]; if(!text) return; await fetch('/api/youtube/reply',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({parentId,text})}); setReplyMap(p=>({...p,[parentId]:''})); fetchVideo() }
  async function deleteComment(id){ if(!confirm('Delete?')) return; await fetch('/api/youtube/deleteComment?id='+id,{method:'DELETE'}); fetchVideo() }
  async function updateVideo(){ const newTitle = prompt('New title (leave blank to skip)', video?.snippet?.title || ''); const newDesc = prompt('New description (leave blank to skip)', video?.snippet?.description || ''); await fetch('/api/youtube/updateVideo',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({title:newTitle,description:newDesc})}); fetchVideo() }
  async function fetchNotes(){ const r = await fetch('/api/notes?videoId='+process.env.NEXT_PUBLIC_VIDEO_ID); const j = await r.json(); setNotes(j.notes || []) }
  async function addNote(){ if(!noteText) return; await fetch('/api/notes',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({videoId:process.env.NEXT_PUBLIC_VIDEO_ID, text: noteText})}); setNoteText(''); fetchNotes() }

  return (
    <div className="container">
      <div className="header">
        <div className="logo">YT Companion</div>
        <div className="row">
{video ? null : (
  authUrl
    ? <a className="button" href={authUrl}>Connect Google</a>
    : <button className="button" disabled>Loading...</button>
)}
        </div>
      </div>

      <div style={{display:'flex',gap:16}}>
        <div className="left-col">
          <div className="card">
            <h2>Video</h2>
            {loading && <p className="small">Loading video...</p>}
            {!loading && !video && <p className="small">No video data. Sign in first.</p>}
            {video && (
              <>
                <div className="video-frame">
                  <iframe width="100%" height="100%" src={`https://www.youtube.com/embed/${process.env.NEXT_PUBLIC_VIDEO_ID}`} frameBorder="0" allowFullScreen title="video"></iframe>
                </div>
                <div className="meta">
                  <div className="left">
                    <h3 style={{margin:0}}>{video.snippet.title}</h3>
                    <p className="small">{video.snippet.description}</p>
                    <div className="controls">
                      <button className="button" onClick={updateVideo}>Edit title/description</button>
                    </div>
                  </div>
                  <div className="right-col">
                    <div className="card note">
                      <div className="kv"><span>Views</span><strong>{video.statistics.viewCount}</strong></div>
                      <div className="kv"><span>Likes</span><strong>{video.statistics.likeCount || '—'}</strong></div>
                      <div className="kv"><span>Comments</span><strong>{video.statistics.commentCount || 0}</strong></div>
                    </div>
                  </div>
                </div>
              </>
            )}
          </div>

          <div className="card">
            <h2>Comments</h2>
            <textarea value={commentText} onChange={e=>setCommentText(e.target.value)} placeholder="Add comment" />
            <div style={{marginTop:8}}>
              <button className="button" onClick={postComment}>Post comment</button>
            </div>

            <div style={{marginTop:12}}>
              {video?.commentThreads?.map(thread => (
                <div key={thread.id} className="comment">
                  <p><strong>{thread.snippet.topLevelComment.snippet.authorDisplayName}</strong>: {thread.snippet.topLevelComment.snippet.textOriginal}</p>
                  <p className="small">Replies: {thread.snippet.totalReplyCount}</p>
                  <div style={{display:'flex',gap:8, marginTop:6}}>
                    <button className="button" onClick={()=>deleteComment(thread.snippet.topLevelComment.id)}>Delete</button>
                  </div>
                  <div style={{marginTop:8}}>
                    <textarea placeholder="Reply" value={replyMap[thread.id]||''} onChange={e=>setReplyMap(p=>({...p,[thread.id]:e.target.value}))} />
                    <div style={{marginTop:8}}><button className="button" onClick={()=>postReply(thread.snippet.topLevelComment.id)}>Reply</button></div>
                  </div>
                  {thread.replies?.comments?.map(c=>(
                    <div key={c.id} style={{marginTop:8,paddingLeft:12}}>
                      <p><strong>{c.snippet.authorDisplayName}</strong>: {c.snippet.textOriginal}</p>
                    </div>
                  ))}
                </div>
              ))}
            </div>
          </div>

        </div>

        <div style={{width:320}}>
          <div className="card">
            <h3>Notes</h3>
            <textarea value={noteText} onChange={e=>setNoteText(e.target.value)} placeholder="Idea..." />
            <div style={{marginTop:8}}><button className="button" onClick={addNote}>Add note</button></div>
            <div style={{marginTop:12}}>
              {notes.map(n=>(
                <div key={n._id} className="note" style={{marginBottom:8}}>
                  <div className="small">{n.text}</div>
                  <div className="small" style={{marginTop:6}}>{new Date(n.createdAt).toLocaleString()}</div>
                </div>
              ))}
            </div>
          </div>

          <div className="card">
            <h3>Quick actions</h3>
            <div className="small">Video ID: <strong>{process.env.NEXT_PUBLIC_VIDEO_ID}</strong></div>
            <div style={{marginTop:8}}><a className="button" href={`https://studio.youtube.com/video/${process.env.NEXT_PUBLIC_VIDEO_ID}/edit`} target="_blank" rel="noreferrer">Open in YouTube Studio</a></div>
          </div>
        </div>
      </div>

      <div className="footer">YT Companion • Built for the assignment</div>
    </div>
  )
}
