import axios from "axios"
import {load} from "cheerio"

async function scrape(url:string) {
    const response = (await axios.get(url));
    if (response.status == 200) {
        return response.data
    }
    
}

function parsePage(contents:string) {

}


// Example usage - uncomment to test
// scrape("https://www.scrapingcourse.com/ecommerce/").then(contents => {
//   if (contents) {
//     parsePage(contents)
//   }
// })