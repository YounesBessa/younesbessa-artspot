import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Storage } from '@capacitor/storage';
import { environment } from '../../environments/environment';
import { Art } from '../models/art';
import { from, Observable } from 'rxjs';
import { map, switchMap } from 'rxjs/operators';

const CACHE_KEY = 'arts';

@Injectable({
    providedIn: 'root'
})
export class ArtService {
    private url = environment.apiUrl;

    constructor(private http: HttpClient){}

    /**
     * Returns every artwork. The list is cached in Capacitor Storage and served from
     * the cache when available; the cache is cleared whenever an artwork is added.
     */
    getAll(){
        const observable = new Observable<Array<any>>(observer => {
            Storage.get({
                key: CACHE_KEY,
            }).then(cached => {
                if(cached.value){
                    observer.next(JSON.parse(cached.value));
                    observer.complete();
                }else{
                    this.http.get<Array<any>>(this.url).subscribe(data => {
                        observer.next(data);
                        observer.complete();
                        Storage.set({
                            key: CACHE_KEY,
                            value: JSON.stringify(data),
                        });
                    }, error => observer.error(error));
                }
            });
        });

        return observable;
    }

    get(id: number){
        return this.http.get<any>(this.url + id);
    }

    add(art: Art){
        // Invalidate the cached list so the new artwork shows up on the list page.
        return this.http.post(this.url, art).pipe(
            switchMap(result => from(Storage.remove({ key: CACHE_KEY })).pipe(map(() => result)))
        );
    }
}
