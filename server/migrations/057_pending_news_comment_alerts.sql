-- Notify authorised newsroom reviewers about comments already awaiting moderation.
DO $$
DECLARE
 pending_comment record;
BEGIN
 FOR pending_comment IN
  SELECT c.id,c.display_name,a.headline
  FROM news_comments c
  JOIN news_articles a ON a.id=c.article_id
  WHERE c.status='pending'
  ORDER BY c.created_at
 LOOP
  PERFORM giit_notify_permission(
   'news:review',
   'news',
   'news_comment_pending',
   'Pending news comment requires review',
   pending_comment.display_name||' commented on "'||pending_comment.headline||'". Open Comments in News Administration to review.',
   'news_comment',
   pending_comment.id,
   'news-comment-pending:'||pending_comment.id::text,
   '/?giit=news-administrator-portal&giitNewsSection=Comments&giitNewsComment='||pending_comment.id::text
  );
 END LOOP;
END $$;
