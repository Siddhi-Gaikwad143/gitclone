import { useState, useEffect, useCallback } from 'react';
import api from '../utils/api';
import { getErrorMessage } from '../utils/helpers';

/* ─── useRepos ──────────────────────────────────────────────────── */
export const useRepos = (params = {}) => {
  const [repos, setRepos]   = useState([]);
  const [total, setTotal]   = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError]   = useState(null);

  const fetch = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const { data } = await api.get('/repos', { params });
      setRepos(data.repos);
      setTotal(data.total);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [JSON.stringify(params)]);

  useEffect(() => { fetch(); }, [fetch]);

  return { repos, total, loading, error, refetch: fetch };
};

/* ─── useRepo ───────────────────────────────────────────────────── */
export const useRepo = (owner, name) => {
  const [repo, setRepo]     = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError]   = useState(null);

  const fetch = useCallback(async () => {
    if (!owner || !name) return;
    setLoading(true);
    setError(null);
    try {
      const { data } = await api.get(`/repos/${owner}/${name}`);
      setRepo(data.repo);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [owner, name]);

  useEffect(() => { fetch(); }, [fetch]);

  return { repo, setRepo, loading, error, refetch: fetch };
};

/* ─── useCommits ────────────────────────────────────────────────── */
export const useCommits = (repoId, page = 1) => {
  const [commits, setCommits] = useState([]);
  const [total, setTotal]     = useState(0);
  const [pages, setPages]     = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError]     = useState(null);

  const fetch = useCallback(async () => {
    if (!repoId) return;
    setLoading(true);
    setError(null);
    try {
      const { data } = await api.get(`/commits/${repoId}`, { params: { page, limit: 20 } });
      setCommits(data.commits);
      setTotal(data.total);
      setPages(data.pages);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [repoId, page]);

  useEffect(() => { fetch(); }, [fetch]);

  return { commits, total, pages, loading, error, refetch: fetch };
};

/* ─── useFileTree ───────────────────────────────────────────────── */
export const useFileTree = (repoId, commitHash) => {
  const [tree, setTree]       = useState([]);
  const [isEmpty, setIsEmpty] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError]     = useState(null);

  const fetch = useCallback(async () => {
    if (!repoId) return;
    setLoading(true);
    setError(null);
    try {
      const params = commitHash ? { commitHash } : {};
      const { data } = await api.get(`/files/${repoId}/tree`, { params });
      setTree(data.tree);
      setIsEmpty(data.isEmpty);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [repoId, commitHash]);

  useEffect(() => { fetch(); }, [fetch]);

  return { tree, isEmpty, loading, error, refetch: fetch };
};
