FROM jupyter/minimal-notebook:python-3.11

# Switch to root for installs
USER root
RUN apt-get update && apt-get install -y --no-install-recommends \
    build-essential curl git && \
    rm -rf /var/lib/apt/lists/*

USER ${NB_UID}

# Core packages & kernels
RUN pip install --no-cache-dir \
    jupyterlab==4.* jupyter_server==2.* ipykernel==6.* \
    ipython==8.* nest-asyncio==1.* \
    duckdb==1.* ipython-sql==0.5.* \
    pyspark==3.5.* \
    pandas==2.* pyarrow==16.*

# Make sure Python kernel is registered (it already is)
RUN python -m ipykernel install --user

# Convenience: default notebook directory mounted at /home/jovyan/work via docker-compose
WORKDIR /home/jovyan